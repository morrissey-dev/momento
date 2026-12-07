-- Applied to the existing Momento project as migration
-- 20261207125426_momento_repair_existing_schema. Preserves existing surprises.
-- supabase/harden-share-lookup.sql subsequently moves the privileged helper
-- out of the public Data API schema.

begin;

-- Abort rather than convert or discard any memories added after inspection.
do $$
begin
  if exists (select 1 from public.memories) then
    raise exception 'Momento repair stopped: memories is no longer empty; migrate its data explicitly.';
  end if;
end
$$;

alter table public.memories alter column surprise_id drop default;
alter table public.memories
  alter column surprise_id type uuid using surprise_id::text::uuid;
alter table public.memories
  add constraint memories_surprise_id_fkey
  foreign key (surprise_id) references public.surprises(id) on delete cascade;
create index if not exists memories_surprise_id_idx on public.memories(surprise_id);

-- Keep the existing permissive policies in place, but add restrictive policies
-- so anonymous clients cannot enumerate the five saved surprises or bypass the
-- creator validation. The recipient reads one bearer-link UUID through the RPC.
create policy momento_deny_direct_surprise_reads
  on public.surprises as restrictive for select to anon, authenticated
  using (false);

create policy momento_validate_surprise_inserts
  on public.surprises as restrictive for insert to anon, authenticated
  with check (
    char_length(btrim(coalesce(occasion, ''))) between 1 and 80
    and char_length(btrim(coalesce(recipient_name, ''))) between 1 and 100
    and char_length(btrim(coalesce(sender_name, ''))) <= 100
    and char_length(btrim(coalesce(message, ''))) between 1 and 5000
    and (theme is null or theme in ('rose', 'sunset', 'lavender', 'midnight', 'golden'))
    and music_url is null
  );

create policy momento_insert_memories
  on public.memories for insert to anon, authenticated
  with check (
    char_length(image_url) between 1 and 2048
    and char_length(coalesce(caption, '')) <= 300
  );

-- This is a narrow bearer-link endpoint: it returns only recipient-facing
-- fields for the supplied random UUID. Direct table reads remain blocked.
create function public.get_public_surprise(surprise_id uuid)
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

revoke all on function public.get_public_surprise(uuid) from public;
grant execute on function public.get_public_surprise(uuid) to anon, authenticated;

-- Preserve public object access. Only fill the bucket's missing upload limits;
-- never relax an existing restriction or switch the bucket's visibility.
do $$
begin
  update storage.buckets
  set file_size_limit = coalesce(file_size_limit, 5242880),
      allowed_mime_types = coalesce(allowed_mime_types, array['image/jpeg', 'image/png', 'image/webp'])
  where id = 'surprise-photos' and public is true;
  if not found then
    raise exception 'Expected public bucket surprise-photos was not found; no bucket setting was changed.';
  end if;
end
$$;

create policy momento_upload_surprise_photos
  on storage.objects for insert to anon, authenticated
  with check (
    bucket_id = 'surprise-photos'
    and name like 'memories/%'
  );

commit;
