import fs from 'node:fs';

const env = fs.readFileSync('.env', 'utf8');
const url = env.match(/^NEXT_PUBLIC_SUPABASE_URL=(.*)$/m)?.[1]?.trim();
const pages = JSON.parse(fs.readFileSync('src/data.json', 'utf8'));
const refs = new Set();
const walk = (value) => {
  if (typeof value === 'string' && value.startsWith('/')) refs.add(value);
  else if (Array.isArray(value)) value.forEach(walk);
  else if (value && typeof value === 'object') Object.values(value).forEach(walk);
};
walk(pages);
const text = (value) => value == null ? 'null' : `'${String(value).replaceAll("'", "''")}'`;
const json = (value) => `'${JSON.stringify(value).replaceAll("'", "''")}'::jsonb`;
const mediaPath = (ref) => ref.replace(/^\//, '');
const mediaUrl = (ref) => `${url}/storage/v1/object/public/site-media/${mediaPath(ref)}`;
const replaceMedia = (value) => {
  if (typeof value === 'string' && value.startsWith('/')) return mediaUrl(value);
  if (Array.isArray(value)) return value.map(replaceMedia);
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, replaceMedia(item)]));
  return value;
};

const sql = ['begin;'];
for (const ref of refs) {
  const type = ref.endsWith('.mp4') ? 'video' : 'image';
  const mime = ref.endsWith('.svg') ? 'image/svg+xml' : ref.endsWith('.png') ? 'image/png' : ref.endsWith('.webp') ? 'image/webp' : ref.endsWith('.mp4') ? 'video/mp4' : 'image/jpeg';
  sql.push(`insert into public.media_assets(storage_path, public_url, media_type, mime_type) values (${text(mediaPath(ref))}, ${text(mediaUrl(ref))}, ${text(type)}, ${text(mime)}) on conflict (storage_path) do update set public_url = excluded.public_url, media_type = excluded.media_type, mime_type = excluded.mime_type;`);
}
const pageEntries = Object.entries(pages).filter(([slug]) => slug !== 'main' && slug !== 'works');
for (const [index, [slug, page]] of pageEntries.entries()) {
  const background = page.bgImage ? `(select id from public.media_assets where storage_path = ${text(mediaPath(page.bgImage))})` : 'null';
  const route = page.link ?? (slug === 'home' ? '/' : `/${slug}`);
  sql.push(`insert into public.site_pages(slug, route, title, category, subtitle, background_media_id, page_type, is_published, sort_order) values (${text(slug)}, ${text(route)}, ${text(page.title ?? slug)}, ${text(page.category)}, ${text(page.subtitle)}, ${background}, ${text(page.serviceAbout ? 'service' : 'page')}, true, ${index}) on conflict (slug) do update set route = excluded.route, title = excluded.title, category = excluded.category, subtitle = excluded.subtitle, background_media_id = excluded.background_media_id, page_type = excluded.page_type, sort_order = excluded.sort_order;`);
  sql.push(`insert into public.page_sections(page_id, section_type, title, body, sort_order, is_visible) select id, 'content', ${text(page.title ?? slug)}, ${json(replaceMedia(page))}, 0, true from public.site_pages where slug = ${text(slug)} on conflict (page_id, section_type, sort_order) do update set title = excluded.title, body = excluded.body, is_visible = true;`);
}
for (const [index, [slug, project]] of Object.entries(pages.works?.projects ?? {}).entries()) {
  const hero = `(select id from public.media_assets where storage_path = ${text(mediaPath(project.heroImage))})`;
  const full = `(select id from public.media_assets where storage_path = ${text(mediaPath(project.fullWidthImage))})`;
  sql.push(`insert into public.works_projects(slug, title, subtitle, intro_description, address, latitude, longitude, hero_media_id, full_width_media_id, is_published, sort_order) values (${text(slug)}, ${text(project.title)}, ${text(project.subtitle)}, ${text(project.introDescription)}, ${text(project.address?.address)}, ${Number(project.address?.latitude) || 0}, ${Number(project.address?.longitude) || 0}, ${hero}, ${full}, true, ${index}) on conflict (slug) do update set title = excluded.title, subtitle = excluded.subtitle, intro_description = excluded.intro_description, address = excluded.address, latitude = excluded.latitude, longitude = excluded.longitude, hero_media_id = excluded.hero_media_id, full_width_media_id = excluded.full_width_media_id, sort_order = excluded.sort_order;`);
}
const contact = pages.contact ?? {};
sql.push(`insert into public.company(name, address_label, address, phone, email, is_active) values (${text('Ideal House')}, ${text(contact.address)}, ${text(contact.office)}, ${text(contact.phone)}, ${text(contact.email)}, true);`);
sql.push('commit;');
process.stdout.write(sql.join('\n'));
