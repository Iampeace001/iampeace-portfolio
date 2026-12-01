-- Run this in your Supabase project's SQL Editor.
create table if not exists public.portfolio_projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text not null default '',
  category text not null check (category in ('End-to-end', 'Product design', 'Frontend')),
  kind text not null default '',
  year text not null default '',
  tools text[] not null default '{}',
  theme text not null default 'ledger',
  visual text not null default 'ledger' check (visual in ('ledger', 'orbit', 'fieldnotes')),
  image_url text,
  image_path text,
  problem text not null default '',
  approach text not null default '',
  implementation text not null default '',
  takeaway text not null default '',
  links jsonb not null default '[]'::jsonb,
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.portfolio_projects enable row level security;
grant select on public.portfolio_projects to anon, authenticated;
grant insert, update, delete on public.portfolio_projects to authenticated;

drop policy if exists "Anyone can read published portfolio projects" on public.portfolio_projects;
create policy "Anyone can read published portfolio projects"
  on public.portfolio_projects for select to anon, authenticated
  using (published or (auth.jwt() -> 'app_metadata' ->> 'role') = 'portfolio_admin');

drop policy if exists "Portfolio admins can insert projects" on public.portfolio_projects;
create policy "Portfolio admins can insert projects"
  on public.portfolio_projects for insert to authenticated
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'portfolio_admin');

drop policy if exists "Portfolio admins can update projects" on public.portfolio_projects;
create policy "Portfolio admins can update projects"
  on public.portfolio_projects for update to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'portfolio_admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'portfolio_admin');

drop policy if exists "Portfolio admins can delete projects" on public.portfolio_projects;
create policy "Portfolio admins can delete projects"
  on public.portfolio_projects for delete to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'portfolio_admin');

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio-projects', 'portfolio-projects', true, 8388608, array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do update set public = true, file_size_limit = 8388608,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/avif'];

drop policy if exists "Portfolio admins can upload project images" on storage.objects;
create policy "Portfolio admins can upload project images"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'portfolio-projects' and (auth.jwt() -> 'app_metadata' ->> 'role') = 'portfolio_admin');

drop policy if exists "Portfolio admins can update project images" on storage.objects;
create policy "Portfolio admins can update project images"
  on storage.objects for update to authenticated
  using (bucket_id = 'portfolio-projects' and (auth.jwt() -> 'app_metadata' ->> 'role') = 'portfolio_admin')
  with check (bucket_id = 'portfolio-projects' and (auth.jwt() -> 'app_metadata' ->> 'role') = 'portfolio_admin');

drop policy if exists "Portfolio admins can delete project images" on storage.objects;
create policy "Portfolio admins can delete project images"
  on storage.objects for delete to authenticated
  using (bucket_id = 'portfolio-projects' and (auth.jwt() -> 'app_metadata' ->> 'role') = 'portfolio_admin');
