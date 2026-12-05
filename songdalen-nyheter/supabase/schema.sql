-- Run this in Supabase SQL Editor. Create first admin user in Authentication,
-- then insert their UUID into profiles with role='admin'.
create extension if not exists pgcrypto;
create table if not exists public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 display_name text,
 role text not null default 'journalist' check (role in ('admin','editor','journalist')),
 created_at timestamptz not null default now()
);
create table if not exists public.articles (
 id uuid primary key default gen_random_uuid(),
 title text not null,
 slug text not null unique,
 excerpt text not null default '',
 body text not null default '',
 image_url text,
 image_caption text,
 category text not null default 'Songdalen',
 author_name text,
 status text not null default 'draft' check (status in ('draft','published','scheduled')),
 is_featured boolean not null default false,
 published_at timestamptz,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index if not exists articles_status_date_idx on public.articles(status,published_at desc);
alter table public.profiles enable row level security;
alter table public.articles enable row level security;
create or replace function public.is_editor()
returns boolean language sql stable security definer set search_path=public
as $$ select exists(select 1 from public.profiles where id=auth.uid() and role in ('admin','editor')) $$;
do $$ begin
 if not exists (select 1 from pg_policies where schemaname='public' and tablename='profiles' and policyname='Profiles visible to self or editors') then
  create policy "Profiles visible to self or editors" on public.profiles for select to authenticated using (id=auth.uid() or public.is_editor());
 end if;
end $$;
do $$ begin
 if not exists (select 1 from pg_policies where schemaname='public' and tablename='articles' and policyname='Published articles are public') then
  create policy "Published articles are public" on public.articles for select using (status='published' or public.is_editor());
 end if;
end $$;
do $$ begin
 if not exists (select 1 from pg_policies where schemaname='public' and tablename='articles' and policyname='Editors insert articles') then
  create policy "Editors insert articles" on public.articles for insert to authenticated with check (public.is_editor());
 end if;
end $$;
do $$ begin
 if not exists (select 1 from pg_policies where schemaname='public' and tablename='articles' and policyname='Editors update articles') then
  create policy "Editors update articles" on public.articles for update to authenticated using (public.is_editor()) with check (public.is_editor());
 end if;
end $$;
do $$ begin
 if not exists (select 1 from pg_policies where schemaname='public' and tablename='articles' and policyname='Editors delete articles') then
  create policy "Editors delete articles" on public.articles for delete to authenticated using (public.is_editor());
 end if;
end $$;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('article-images','article-images',true,10485760,array['image/jpeg','image/png','image/webp','image/avif'])
on conflict(id) do nothing;
do $$ begin
 if not exists (select 1 from pg_policies where schemaname='storage' and tablename='objects' and policyname='Public can view article images') then
  create policy "Public can view article images" on storage.objects for select using(bucket_id='article-images');
 end if;
end $$;
do $$ begin
 if not exists (select 1 from pg_policies where schemaname='storage' and tablename='objects' and policyname='Editors upload article images') then
  create policy "Editors upload article images" on storage.objects for insert to authenticated with check(bucket_id='article-images' and public.is_editor());
 end if;
end $$;
do $$ begin
 if not exists (select 1 from pg_policies where schemaname='storage' and tablename='objects' and policyname='Editors update article images') then
  create policy "Editors update article images" on storage.objects for update to authenticated using(bucket_id='article-images' and public.is_editor());
 end if;
end $$;
do $$ begin
 if not exists (select 1 from pg_policies where schemaname='storage' and tablename='objects' and policyname='Editors delete article images') then
  create policy "Editors delete article images" on storage.objects for delete to authenticated using(bucket_id='article-images' and public.is_editor());
 end if;
end $$;
-- Create a profile for the first administrator after creating their Auth user:
-- insert into public.profiles(id,display_name,role) values ('AUTH-USER-UUID','Redaktør','admin');
