alter table public.essays
  add column if not exists finished_at timestamptz;
