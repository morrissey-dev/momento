-- Add optional birthday details and poster celebration settings to an existing project.
-- Existing surprises retain null birthday details and receive the festive/date-visible defaults.

begin;

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated;

alter table public.surprises
  add column if not exists recipient_birthday_day smallint check (recipient_birthday_day is null or recipient_birthday_day between 1 and 31),
  add column if not exists recipient_birthday_month smallint check (recipient_birthday_month is null or recipient_birthday_month between 1 and 12),
  add column if not exists poster_show_date_badge boolean not null default true,
  add column if not exists poster_celebration_intensity text not null default 'festive' check (poster_celebration_intensity in ('elegant', 'festive', 'grand'));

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
      'poster_foreground_image_url', s.poster_foreground_image_url,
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
