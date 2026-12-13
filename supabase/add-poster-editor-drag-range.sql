-- Expand the allowed vertical placement for the poster text layer.
-- Existing saved positions remain unchanged; the creator can now drag text higher.

alter table public.surprises
  drop constraint if exists surprises_poster_text_position_y_check;

alter table public.surprises
  add constraint surprises_poster_text_position_y_check
  check (poster_text_position_y between 3 and 32);
