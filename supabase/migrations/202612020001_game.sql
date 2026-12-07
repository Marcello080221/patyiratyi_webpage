create table public.game_saves (
  owner uuid primary key references auth.users(id) on delete cascade,
  revision bigint not null check (revision > 0),
  state jsonb not null,
  last_action uuid not null,
  last_replay jsonb
);
alter table public.game_saves enable row level security;
revoke all on public.game_saves from public, anon, authenticated;
grant select, insert, update on public.game_saves to service_role;

-- Only the authenticated Edge Function's service client calls this compare-and-swap.
create function public.save_game_action(
  p_owner uuid, p_expected bigint, p_action uuid, p_state jsonb, p_replay jsonb
) returns boolean language plpgsql security invoker set search_path = '' as $$
declare changed integer;
begin
  if p_expected = 0 then
    insert into public.game_saves(owner, revision, state, last_action, last_replay)
      values (p_owner, 1, p_state, p_action, p_replay) on conflict (owner) do nothing;
  else
    update public.game_saves set revision = revision + 1, state = p_state,
      last_action = p_action, last_replay = p_replay
      where owner = p_owner and revision = p_expected;
  end if;
  get diagnostics changed = row_count;
  return changed = 1;
end;
$$;
revoke all on function public.save_game_action(uuid,bigint,uuid,jsonb,jsonb) from public, anon, authenticated;
grant execute on function public.save_game_action(uuid,bigint,uuid,jsonb,jsonb) to service_role;
