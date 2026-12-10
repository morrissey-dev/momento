-- Momento's anonymous-link schema. Apply this in the Supabase SQL editor.
-- Surprise IDs are random UUID bearer links: anyone who has one can view that surprise.

create table if not exists public.surprises (
  id uuid primary key,
  occasion text not null check (char_length(occasion) between 1 and 80),
  recipient_name text check (recipient_name is null or char_length(recipient_name) <= 100),
  recipient_birthday_day smallint check (recipient_birthday_day is null or recipient_birthday_day between 1 and 31),
  recipient_birthday_month smallint check (recipient_birthday_month is null or recipient_birthday_month between 1 and 12),
  sender_name text check (sender_name is null or char_length(sender_name) <= 100),
  message text check (message is null or char_length(message) <= 5000),
  music_url text,
  theme text,
  background_image_url text,
  poster_background_image_url text,
  poster_foreground_image_url text,
  poster_foreground_is_cutout boolean not null default false,
  poster_top_heading text check (poster_top_heading is null or char_length(poster_top_heading) <= 100),
  poster_supporting_message text check (poster_supporting_message is null or char_length(poster_supporting_message) <= 300),
  poster_date_badge text check (poster_date_badge is null or char_length(poster_date_badge) <= 30),
  poster_show_date_badge boolean not null default true,
  poster_celebration_intensity text not null default 'festive' check (poster_celebration_intensity in ('elegant', 'festive', 'grand')),
  poster_background_position_x integer not null default 68 check (poster_background_position_x between 0 and 100),
  poster_background_position_y integer not null default 35 check (poster_background_position_y between 0 and 100),
  poster_background_opacity integer not null default 55 check (poster_background_opacity between 25 and 75),
  poster_foreground_position_x integer not null default 0 check (poster_foreground_position_x between 0 and 16),
  poster_foreground_position_y integer not null default 8 check (poster_foreground_position_y between 0 and 18),
  poster_foreground_scale integer not null default 100 check (poster_foreground_scale between 80 and 120),
  poster_foreground_fit text not null default 'contain' check (poster_foreground_fit in ('contain', 'cover')),
  poster_foreground_on_top boolean not null default true,
  poster_text_position_x integer not null default 54 check (poster_text_position_x between 50 and 58),
  poster_text_position_y integer not null default 5 check (poster_text_position_y between 3 and 10),
  created_at timestamptz not null default now()
);
create table if not exists public.memories (
  id uuid primary key default gen_random_uuid(),
  surprise_id uuid not null references public.surprises(id) on delete cascade,
  image_url text not null,
  caption text check (caption is null or char_length(caption) <= 300),
  use_in_filmstrip boolean not null default false,
  created_at timestamptz not null default now()
);

-- Older project schemas may not have these optional display columns.
alter table public.surprises add column if not exists music_url text;
alter table public.surprises add column if not exists theme text;
alter table public.surprises add column if not exists background_image_url text;
alter table public.surprises add column if not exists poster_background_image_url text;
alter table public.surprises add column if not exists recipient_birthday_day smallint check (recipient_birthday_day is null or recipient_birthday_day between 1 and 31);
alter table public.surprises add column if not exists recipient_birthday_month smallint check (recipient_birthday_month is null or recipient_birthday_month between 1 and 12);
alter table public.surprises add column if not exists poster_foreground_image_url text;
alter table public.surprises add column if not exists poster_foreground_is_cutout boolean not null default false;
alter table public.surprises add column if not exists poster_top_heading text check (poster_top_heading is null or char_length(poster_top_heading) <= 100);
alter table public.surprises add column if not exists poster_supporting_message text check (poster_supporting_message is null or char_length(poster_supporting_message) <= 300);
alter table public.surprises add column if not exists poster_date_badge text check (poster_date_badge is null or char_length(poster_date_badge) <= 30);
alter table public.surprises add column if not exists poster_show_date_badge boolean not null default true;
alter table public.surprises add column if not exists poster_celebration_intensity text not null default 'festive' check (poster_celebration_intensity in ('elegant', 'festive', 'grand'));
alter table public.surprises add column if not exists poster_background_position_x integer not null default 68 check (poster_background_position_x between 0 and 100);
alter table public.surprises add column if not exists poster_background_position_y integer not null default 35 check (poster_background_position_y between 0 and 100);
alter table public.surprises add column if not exists poster_background_opacity integer not null default 55 check (poster_background_opacity between 25 and 75);
alter table public.surprises add column if not exists poster_foreground_position_x integer not null default 0 check (poster_foreground_position_x between 0 and 16);
alter table public.surprises add column if not exists poster_foreground_position_y integer not null default 8 check (poster_foreground_position_y between 0 and 18);
alter table public.surprises add column if not exists poster_foreground_scale integer not null default 100 check (poster_foreground_scale between 80 and 120);
alter table public.surprises add column if not exists poster_foreground_fit text not null default 'contain' check (poster_foreground_fit in ('contain', 'cover'));
alter table public.surprises add column if not exists poster_foreground_on_top boolean not null default true;
alter table public.surprises add column if not exists poster_text_position_x integer not null default 54 check (poster_text_position_x between 50 and 58);
alter table public.surprises add column if not exists poster_text_position_y integer not null default 5 check (poster_text_position_y between 3 and 10);
alter table public.memories add column if not exists id uuid default gen_random_uuid();
alter table public.memories add column if not exists caption text;
alter table public.memories add column if not exists use_in_filmstrip boolean not null default false;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'surprises_recipient_birthday_pair_check'
      and conrelid = 'public.surprises'::regclass
  ) then
    alter table public.surprises add constraint surprises_recipient_birthday_pair_check
      check (
        (recipient_birthday_day is null and recipient_birthday_month is null)
        or (
          recipient_birthday_day is not null
          and recipient_birthday_month is not null
          and recipient_birthday_day <= case recipient_birthday_month
            when 2 then 29
            when 4 then 30
            when 6 then 30
            when 9 then 30
            when 11 then 30
            else 31
          end
        )
      );
  end if;
end
$$;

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
      'recipient_birthday_day', s.recipient_birthday_day,
      'recipient_birthday_month', s.recipient_birthday_month,
      'sender_name', s.sender_name,
      'message', s.message,
      'music_url', s.music_url,
      'theme', s.theme,
      'background_image_url', s.background_image_url,
      'poster_background_image_url', s.poster_background_image_url,
      'poster_foreground_image_url', s.poster_foreground_image_url,
      'poster_foreground_is_cutout', s.poster_foreground_is_cutout,
      'poster_top_heading', s.poster_top_heading,
      'poster_supporting_message', s.poster_supporting_message,
      'poster_date_badge', s.poster_date_badge,
      'poster_show_date_badge', s.poster_show_date_badge,
      'poster_celebration_intensity', s.poster_celebration_intensity,
      'poster_background_position_x', s.poster_background_position_x,
      'poster_background_position_y', s.poster_background_position_y,
      'poster_background_opacity', s.poster_background_opacity,
      'poster_foreground_position_x', s.poster_foreground_position_x,
      'poster_foreground_position_y', s.poster_foreground_position_y,
      'poster_foreground_scale', s.poster_foreground_scale,
      'poster_foreground_fit', s.poster_foreground_fit,
      'poster_foreground_on_top', s.poster_foreground_on_top,
      'poster_text_position_x', s.poster_text_position_x,
      'poster_text_position_y', s.poster_text_position_y
    ),
    'memories', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', m.id,
        'image_url', m.image_url,
        'caption', m.caption,
        'use_in_filmstrip', m.use_in_filmstrip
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
