-- Add saved recipient-poster opacity, layer order, and text placement controls.
begin;

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated;

alter table public.surprises
  add column if not exists poster_background_opacity integer not null default 55 check (poster_background_opacity between 25 and 75),
  add column if not exists poster_foreground_on_top boolean not null default true,
  add column if not exists poster_text_position_x integer not null default 54 check (poster_text_position_x between 50 and 58),
  add column if not exists poster_text_position_y integer not null default 5 check (poster_text_position_y between 3 and 10);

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
      'background_image_url', s.background_image_url,
      'poster_foreground_image_url', s.poster_foreground_image_url,
      'poster_top_heading', s.poster_top_heading,
      'poster_supporting_message', s.poster_supporting_message,
      'poster_date_badge', s.poster_date_badge,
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

commit;
