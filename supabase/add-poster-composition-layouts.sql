-- Allow creators to mirror the poster composition.
-- Existing surprises keep their current positions; only the accepted ranges widen.

begin;

alter table public.surprises
  drop constraint if exists surprises_poster_foreground_position_x_check,
  drop constraint if exists surprises_poster_text_position_x_check;

alter table public.surprises
  add constraint surprises_poster_foreground_position_x_check
    check (poster_foreground_position_x between 0 and 42),
  add constraint surprises_poster_text_position_x_check
    check (poster_text_position_x between 5 and 58);

commit;
