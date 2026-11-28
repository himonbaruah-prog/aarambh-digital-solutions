-- AARAMBH Digital Solutions: run this entire file in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 90),
  category text not null check (category in ('Websites','Entertainment','Business','Design')),
  description text not null check (char_length(description) between 1 and 240),
  image_url text,
  project_url text,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.admins enable row level security;
alter table public.projects enable row level security;

-- Public visitors can only read published portfolio entries.
drop policy if exists "Public can read published projects" on public.projects;
create policy "Public can read published projects"
on public.projects for select
to anon, authenticated
using (published = true);

-- No public insert/update/delete policies are created.
-- Admin writes happen only through the private API using the server-side service key.
-- The admins table has no public policies; never expose the service-role key.

insert into public.projects (title, category, description, project_url)
select seed.title, seed.category, seed.description, seed.project_url
from (values
  ('AniVerse — Anime Discovery','Entertainment','A live anime discovery website with catalogue and watchlist features.','https://himonbaruah-prog.github.io/anime-website/'),
  ('Modern Storefront','Websites','Interactive sample shop with product cards and a working demo cart.','https://himonbaruah-prog.github.io/aarambh-digital-solutions/demos/modern-storefront.html'),
  ('Greenleaf Local Business','Business','Sample local business site with services and enquiry form demo.','https://himonbaruah-prog.github.io/aarambh-digital-solutions/demos/local-business.html'),
  ('Form & Field Design Studio','Design','Interactive design portfolio with category filters and a copyable colour palette.','https://himonbaruah-prog.github.io/aarambh-digital-solutions/demos/design-studio.html')
) as seed(title, category, description, project_url)
where not exists (
  select 1 from public.projects existing where existing.title = seed.title
);
