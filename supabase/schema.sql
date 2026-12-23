create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nickname text not null check (char_length(nickname) between 1 and 32),
  updated_at timestamptz not null default now()
);

create table if not exists public.essays (
  id uuid primary key,
  owner_id uuid not null references auth.users (id) on delete cascade,
  title text not null default '',
  content text not null default '',
  finished_at timestamptz,
  updated_at timestamptz not null default now()
);

alter table public.essays
  add column if not exists finished_at timestamptz;

create table if not exists public.ai_usage (
  user_id uuid primary key references auth.users (id) on delete cascade,
  window_started_at timestamptz not null default now(),
  request_count integer not null default 1 check (request_count > 0)
);

create index if not exists essays_owner_updated_idx
  on public.essays (owner_id, updated_at desc);

alter table public.profiles enable row level security;
alter table public.essays enable row level security;
alter table public.ai_usage enable row level security;

revoke all on public.profiles, public.essays from anon;
revoke all on public.ai_usage from public, anon, authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.essays to authenticated;
grant all on public.ai_usage to service_role;

create or replace function public.consume_ai_request(p_user_id uuid, p_limit integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  request_allowed boolean;
begin
  insert into public.ai_usage (user_id, window_started_at, request_count)
  values (p_user_id, now(), 1)
  on conflict (user_id) do update
  set window_started_at = case
        when public.ai_usage.window_started_at <= now() - interval '1 hour' then now()
        else public.ai_usage.window_started_at
      end,
      request_count = case
        when public.ai_usage.window_started_at <= now() - interval '1 hour' then 1
        else least(public.ai_usage.request_count + 1, p_limit + 1)
      end
  returning request_count <= p_limit into request_allowed;

  return request_allowed;
end;
$$;

revoke all on function public.consume_ai_request(uuid, integer) from public, anon, authenticated;
grant execute on function public.consume_ai_request(uuid, integer) to service_role;

create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can create their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "Users can view their own essays"
  on public.essays for select
  using (auth.uid() = owner_id);

create policy "Users can create their own essays"
  on public.essays for insert
  with check (auth.uid() = owner_id);

create policy "Users can update their own essays"
  on public.essays for update
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "Users can delete their own essays"
  on public.essays for delete
  using (auth.uid() = owner_id);
