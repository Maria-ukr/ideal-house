create extension if not exists pgcrypto;

create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  storage_path text not null unique,
  public_url text not null,
  media_type text not null check (media_type in ('image', 'video', 'document', 'other')),
  mime_type text not null,
  alt_text text,
  created_at timestamptz not null default now()
);

create table if not exists public.site_pages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  route text not null unique,
  title text not null,
  category text,
  subtitle text,
  background_media_id uuid references public.media_assets(id) on delete set null,
  page_type text not null default 'page',
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.page_sections (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references public.site_pages(id) on delete cascade,
  section_type text not null,
  title text,
  body jsonb not null default '{}'::jsonb,
  sort_order integer not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (page_id, section_type, sort_order)
);

create table if not exists public.section_media (
  id uuid primary key default gen_random_uuid(),
  section_id uuid not null references public.page_sections(id) on delete cascade,
  media_id uuid not null references public.media_assets(id) on delete restrict,
  role text not null,
  sort_order integer not null default 0,
  unique (section_id, media_id, role, sort_order)
);

create table if not exists public.service_rows (
  id uuid primary key default gen_random_uuid(),
  section_id uuid not null references public.page_sections(id) on delete cascade,
  title text,
  left_text text not null,
  right_text text not null,
  sort_order integer not null default 0,
  unique (section_id, sort_order)
);

create table if not exists public.service_projects (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references public.site_pages(id) on delete cascade,
  title text not null,
  slug text not null,
  link text not null default '/',
  media_id uuid references public.media_assets(id) on delete set null,
  sort_order integer not null default 0,
  is_published boolean not null default true,
  unique (page_id, slug)
);

create table if not exists public.works_projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  subtitle text,
  intro_description text,
  address text,
  latitude numeric,
  longitude numeric,
  hero_media_id uuid references public.media_assets(id) on delete set null,
  full_width_media_id uuid references public.media_assets(id) on delete set null,
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.works_project_media (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.works_projects(id) on delete cascade,
  media_id uuid not null references public.media_assets(id) on delete restrict,
  role text not null check (role in ('detail', 'wide', 'full_width')),
  side_note text,
  sort_order integer not null default 0,
  unique (project_id, role, sort_order)
);

create table if not exists public.company (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  address_label text,
  address text,
  phone text,
  email text,
  social_links jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  value text,
  value_type text not null default 'text',
  media_id uuid references public.media_assets(id) on delete set null,
  updated_at timestamptz not null default now()
);

create index if not exists page_sections_page_id_idx on public.page_sections(page_id, sort_order);
create index if not exists section_media_section_id_idx on public.section_media(section_id, sort_order);
create index if not exists service_projects_page_id_idx on public.service_projects(page_id, sort_order);
create index if not exists works_project_media_project_id_idx on public.works_project_media(project_id, sort_order);

alter table public.media_assets enable row level security;
alter table public.site_pages enable row level security;
alter table public.page_sections enable row level security;
alter table public.section_media enable row level security;
alter table public.service_rows enable row level security;
alter table public.service_projects enable row level security;
alter table public.works_projects enable row level security;
alter table public.works_project_media enable row level security;
alter table public.company enable row level security;
alter table public.site_settings enable row level security;

drop policy if exists "public reads media" on public.media_assets;
create policy "public reads media" on public.media_assets for select using (true);
drop policy if exists "public reads published pages" on public.site_pages;
create policy "public reads published pages" on public.site_pages for select using (is_published);
drop policy if exists "public reads visible sections" on public.page_sections;
create policy "public reads visible sections" on public.page_sections for select using (is_visible and exists (select 1 from public.site_pages p where p.id = page_id and p.is_published));
drop policy if exists "public reads section media" on public.section_media;
create policy "public reads section media" on public.section_media for select using (exists (select 1 from public.page_sections s join public.site_pages p on p.id = s.page_id where s.id = section_id and s.is_visible and p.is_published));
drop policy if exists "public reads service rows" on public.service_rows;
create policy "public reads service rows" on public.service_rows for select using (exists (select 1 from public.page_sections s join public.site_pages p on p.id = s.page_id where s.id = section_id and s.is_visible and p.is_published));
drop policy if exists "public reads service projects" on public.service_projects;
create policy "public reads service projects" on public.service_projects for select using (is_published and exists (select 1 from public.site_pages p where p.id = page_id and p.is_published));
drop policy if exists "public reads works projects" on public.works_projects;
create policy "public reads works projects" on public.works_projects for select using (is_published);
drop policy if exists "public reads works media" on public.works_project_media;
create policy "public reads works media" on public.works_project_media for select using (exists (select 1 from public.works_projects p where p.id = project_id and p.is_published));
drop policy if exists "public reads company" on public.company;
create policy "public reads company" on public.company for select using (is_active);
drop policy if exists "public reads settings" on public.site_settings;
create policy "public reads settings" on public.site_settings for select using (true);

insert into storage.buckets (id, name, public)
values ('site-media', 'site-media', true)
on conflict (id) do update set public = true;

drop policy if exists "public reads site media" on storage.objects;
create policy "public reads site media" on storage.objects for select using (bucket_id = 'site-media');
drop policy if exists "authenticated manages site media" on storage.objects;
create policy "authenticated manages site media" on storage.objects for all to authenticated using (bucket_id = 'site-media') with check (bucket_id = 'site-media');
