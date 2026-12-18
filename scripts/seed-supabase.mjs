import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { createClient } from '@supabase/supabase-js';

const root = process.cwd();
const env = await fs.readFile(path.join(root, '.env'), 'utf8');
for (const line of env.split(/\r?\n/)) {
  const match = line.match(/^\s*([^#=]+)=(.*)$/);
  if (match && !process.env[match[1].trim()]) process.env[match[1].trim()] = match[2].trim();
}

const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) throw new Error('Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY before seeding.');
const supabase = createClient(url, key, { auth: { persistSession: false } });
const pages = JSON.parse(await fs.readFile(path.join(root, 'src/data.json'), 'utf8'));
const report = { uploaded: [], reused: [], missing: [], records: {} };

const mediaRefs = new Set();
function collect(value, target = mediaRefs) {
  if (typeof value === 'string' && value.startsWith('/')) target.add(value);
  else if (Array.isArray(value)) value.forEach((item) => collect(item, target));
  else if (value && typeof value === 'object') Object.values(value).forEach((item) => collect(item, target));
}
collect(pages);
const media = new Map();
const bucket = 'site-media';
const mediaType = (file) => file.endsWith('.mp4') ? 'video' : file.endsWith('.pdf') ? 'document' : 'image';
const mime = (file) => ({ '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp4': 'video/mp4' }[path.extname(file).toLowerCase()] ?? 'application/octet-stream');
const publicUrl = (storagePath) => `${url}/storage/v1/object/public/${bucket}/${storagePath}`;

const files = [];
async function walk(dir) {
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const absolute = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(absolute);
    else if (/\.(jpg|jpeg|png|webp|svg|mp4)$/i.test(entry.name)) files.push(absolute);
  }
}
await walk(path.join(root, 'public'));
for (const absolute of files) {
  const storagePath = path.relative(path.join(root, 'public'), absolute).replaceAll(path.sep, '/');
  const { data: existing } = await supabase.from('media_assets').select('id, public_url').eq('storage_path', storagePath).maybeSingle();
  if (!existing) {
    const { error } = await supabase.storage.from(bucket).upload(storagePath, await fs.readFile(absolute), { contentType: mime(absolute), upsert: true });
    if (error) throw error;
    const { data, error: insertError } = await supabase.from('media_assets').insert({ storage_path: storagePath, public_url: publicUrl(storagePath), media_type: mediaType(absolute), mime_type: mime(absolute) }).select('id, public_url').single();
    if (insertError) throw insertError;
    media.set('/' + storagePath, data); report.uploaded.push(storagePath);
  } else { media.set('/' + storagePath, existing); report.reused.push(storagePath); }
}
for (const ref of mediaRefs) if (!media.has(ref)) report.missing.push(ref);
const asset = (ref) => media.get(ref)?.id ?? null;
const assetUrl = (ref) => media.get(ref)?.public_url ?? null;

const pageRows = Object.entries(pages).filter(([slug]) => slug !== 'main' && slug !== 'works').map(([slug, page], sort_order) => ({ slug, route: page.link ?? (slug === 'home' ? '/' : `/${slug}`), title: page.title ?? slug, category: page.category ?? null, subtitle: page.subtitle ?? null, background_media_id: asset(page.bgImage), page_type: page.serviceAbout ? 'service' : 'page', is_published: true, sort_order }));
const { data: insertedPages, error: pageError } = await supabase.from('site_pages').upsert(pageRows, { onConflict: 'slug' }).select('id, slug');
if (pageError) throw pageError;
const pageIds = new Map(insertedPages.map((row) => [row.slug, row.id]));
report.records.pages = insertedPages.length;

for (const [slug, page] of Object.entries(pages)) {
  if (slug === 'main' || slug === 'works') continue;
  const pageId = pageIds.get(slug);
  const section = { page_id: pageId, section_type: 'content', title: page.title ?? slug, body: { ...page, bgImage: assetUrl(page.bgImage) }, sort_order: 0, is_visible: true };
  const { data: sectionRow, error: sectionError } = await supabase.from('page_sections').upsert(section, { onConflict: 'page_id,section_type,sort_order' }).select('id').single();
  if (sectionError) throw sectionError;
  const refs = [];
  const pageMediaRefs = new Set();
  collect(page, pageMediaRefs);
  for (const ref of pageMediaRefs) { const id = asset(ref); if (id) refs.push({ section_id: sectionRow.id, media_id: id, role: 'content', sort_order: refs.length }); }
  if (refs.length) { const { error } = await supabase.from('section_media').upsert(refs, { onConflict: 'section_id,media_id,role,sort_order' }); if (error) throw error; }
}

const works = pages.works?.projects ?? {};
for (const [slug, project] of Object.entries(works)) {
  const row = { slug, title: project.title, subtitle: project.subtitle, intro_description: project.introDescription, address: project.address?.address, latitude: Number(project.address?.latitude), longitude: Number(project.address?.longitude), hero_media_id: asset(project.heroImage), full_width_media_id: asset(project.fullWidthImage), is_published: Boolean(asset(project.heroImage) && asset(project.fullWidthImage)), sort_order: Object.keys(works).indexOf(slug) };
  const { data, error } = await supabase.from('works_projects').upsert(row, { onConflict: 'slug' }).select('id').single();
  if (error) throw error;
  const gallery = [{ role: 'detail', ref: project.gallerySection?.detailImage, note: project.gallerySection?.sideNote }, { role: 'wide', ref: project.gallerySection?.wideImage, note: project.gallerySection?.sideNote }].filter((item) => asset(item.ref));
  if (gallery.length) { const { error: galleryError } = await supabase.from('works_project_media').upsert(gallery.map((item, index) => ({ project_id: data.id, media_id: asset(item.ref), role: item.role, side_note: item.note ?? null, sort_order: index })), { onConflict: 'project_id,role,sort_order' }); if (galleryError) throw galleryError; }
}

const contact = pages.contact ?? {};
const { error: companyError } = await supabase.from('company').upsert({ name: 'Ideal House', address_label: contact.address, address: contact.office, phone: contact.phone, email: contact.email, is_active: true }, { onConflict: 'id' });
if (companyError) throw companyError;
const settings = [{ key: 'logo-light', value_type: 'media', media_id: asset(pages.main?.['logo-light']) }, { key: 'logo-dark', value_type: 'media', media_id: asset(pages.main?.['logo-dark']) }, { key: 'home-video', value_type: 'media', media_id: asset(pages.home?.bgVideo) }];
const { error: settingsError } = await supabase.from('site_settings').upsert(settings, { onConflict: 'key' });
if (settingsError) throw settingsError;
console.log(JSON.stringify(report, null, 2));
