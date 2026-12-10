-- Persist the creator's separate poster background selection.
-- This migration is additive and safe to run more than once.

begin;

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated;

alter table public.surprises
  add column if not exists poster_background_image_url text;

-- Keep the recipient experience migration self-contained if this file is applied
-- before add-recipient-experience-fields.sql.
alter table public.surprises
  add column if not exists poster_foreground_is_cutout boolean not null default false;

alter table public.memories
  add column if not exists use_in_filmstrip boolean not null default false;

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

commit;
