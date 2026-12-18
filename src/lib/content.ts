import { createClient } from '@supabase/supabase-js';

export type CmsPage = {
  slug: string;
  route: string;
  title: string;
  category: string | null;
  subtitle: string | null;
  backgroundUrl: string | null;
  body: Record<string, unknown>;
};

const getClient = () => createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  { auth: { persistSession: false } },
);

export async function getPageBySlug(slug: string): Promise<CmsPage | null> {
  const supabase = getClient();
  const { data, error } = await supabase
    .from('site_pages')
    .select('slug, route, title, category, subtitle, background_media:media_assets(public_url), sections:page_sections(body)')
    .eq('slug', slug)
    .eq('is_published', true)
    .maybeSingle();
  if (error) throw new Error(`Unable to load page ${slug}: ${error.message}`);
  if (!data) return null;
  const background = Array.isArray(data.background_media) ? data.background_media[0] : data.background_media;
  const section = Array.isArray(data.sections) ? data.sections[0] : data.sections;
  return {
    slug: data.slug,
    route: data.route,
    title: data.title,
    category: data.category,
    subtitle: data.subtitle,
    backgroundUrl: background?.public_url ?? null,
    body: (section?.body ?? {}) as Record<string, unknown>,
  };
}

export async function getPublishedPages(): Promise<CmsPage[]> {
  const supabase = getClient();
  const { data, error } = await supabase
    .from('site_pages')
    .select('slug, route, title, category, subtitle, background_media:media_assets(public_url), sections:page_sections(body)')
    .eq('is_published', true)
    .order('sort_order');
  if (error) throw new Error(`Unable to load pages: ${error.message}`);
  return (data ?? []).map((page) => {
    const background = Array.isArray(page.background_media) ? page.background_media[0] : page.background_media;
    const section = Array.isArray(page.sections) ? page.sections[0] : page.sections;
    return { slug: page.slug, route: page.route, title: page.title, category: page.category, subtitle: page.subtitle, backgroundUrl: background?.public_url ?? null, body: (section?.body ?? {}) as Record<string, unknown> };
  });
}

export async function getCompany() {
  const { data, error } = await getClient()
    .from('company')
    .select('*')
    .eq('is_active', true)
    .limit(1);
  if (error) throw new Error(`Unable to load company: ${error.message}`);
  return data?.[0] ?? null;
}

export async function getWorksProjects() {
  const { data, error } = await getClient().from('works_projects').select('*, hero:media_assets!hero_media_id(public_url), full_width:media_assets!full_width_media_id(public_url), gallery:works_project_media(role, side_note, sort_order, media:media_assets(public_url))').eq('is_published', true).order('sort_order');
  if (error) throw new Error(`Unable to load works: ${error.message}`);
  return data ?? [];
}

