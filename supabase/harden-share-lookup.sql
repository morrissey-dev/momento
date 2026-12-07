-- Harden the public share RPC without exposing a SECURITY DEFINER function
-- in the Data API schema. The UUID in the share URL remains the bearer token.
begin;

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated;

create function private.get_public_surprise(surprise_id uuid)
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
      ) order by m.position nulls last, m.id)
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
