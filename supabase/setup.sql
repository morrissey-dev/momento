-- Momento's anonymous-link schema. Apply this in the Supabase SQL editor.
-- Surprise IDs are random UUID bearer links: anyone who has one can view that surprise.

create table if not exists public.surprises (
  id uuid primary key,
  occasion text not null check (char_length(occasion) between 1 and 80),
  recipient_name text check (recipient_name is null or char_length(recipient_name) <= 100),
  sender_name text check (sender_name is null or char_length(sender_name) <= 100),
  message text check (message is null or char_length(message) <= 5000),
  music_url text,
  theme text,
  background_image_url text,
  created_at timestamptz not null default now()
);
create table if not exists public.memories (
  id uuid primary key default gen_random_uuid(),
  surprise_id uuid not null references public.surprises(id) on delete cascade,
  image_url text not null,
  caption text check (caption is null or char_length(caption) <= 300),
  created_at timestamptz not null default now()
);

-- Older project schemas may not have these optional display columns.
alter table public.surprises add column if not exists music_url text;
alter table public.surprises add column if not exists theme text;
alter table public.surprises add column if not exists background_image_url text;
alter table public.memories add column if not exists id uuid default gen_random_uuid();
alter table public.memories add column if not exists caption text;

grant insert on public.surprises to anon, authenticated;
grant insert on public.memories to anon, authenticated;

alter table public.surprises enable row level security;
alter table public.memories enable row level security;

drop policy if exists "anonymous creators can add surprises" on public.surprises;
create policy "anonymous creators can add surprises"
  on public.surprises for insert to anon, authenticated
  with check (
    char_length(occasion) between 1 and 80
    and (recipient_name is null or char_length(recipient_name) <= 100)
    and (sender_name is null or char_length(sender_name) <= 100)
    and (message is null or char_length(message) <= 5000)
    and (theme is null or theme in ('rose', 'sunset', 'lavender', 'midnight', 'golden'))
    and music_url is null
  );

drop policy if exists "anonymous creators can add memories" on public.memories;
create policy "anonymous creators can add memories"
  on public.memories for insert to anon, authenticated
  with check (char_length(coalesce(caption, '')) <= 300);

-- Do not grant direct table reads. A link holder can request only the one UUID
-- in their link through this function. The JSON includes only recipient-facing fields.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated;

create or replace function private.get_public_surprise(surprise_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'surprise', jsonb_build_object(
      'id', s.id,
      'occasion', s.occasion,
      'recipient_name', s.recipient_name,
      'sender_name', s.sender_name,
      'message', s.message,
      'music_url', s.music_url,
      'theme', s.theme,
      'background_image_url', s.background_image_url
    ),
    'memories', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', m.id,
        'image_url', m.image_url,
        'caption', m.caption
      ))
      from public.memories as m
      where m.surprise_id = s.id
    ), '[]'::jsonb)
  )
  from public.surprises as s
  where s.id = $1;
$$;

revoke all on function private.get_public_surprise(uuid) from public;
grant execute on function private.get_public_surprise(uuid) to anon, authenticated;

create or replace function public.get_public_surprise(surprise_id uuid)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select private.get_public_surprise($1);
$$;

revoke all on function public.get_public_surprise(uuid) from public;
grant execute on function public.get_public_surprise(uuid) to anon, authenticated;

-- Public object URLs are used for photos. The bucket enforces MIME type and size;
-- path prefixes keep uploads in Momento's expected locations.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('surprise-photos', 'surprise-photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "anonymous creators upload Momento photos" on storage.objects;
create policy "anonymous creators upload Momento photos"
  on storage.objects for insert to anon, authenticated
  with check (
    bucket_id = 'surprise-photos'
    and (name like 'memories/%' or name like 'backgrounds/%')
  );
