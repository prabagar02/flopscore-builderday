-- FLOP: schema, RLS, and transactional RPCs
-- Score = 700 + sum(score_events.delta), clamped 300..850 for display. score_events is append-only.

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 40),
  created_at timestamptz not null default now()
);

create table public.circles (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 60),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  invite_token uuid not null unique default gen_random_uuid(),
  personal boolean not null default false,
  created_at timestamptz not null default now()
);
create unique index circles_one_personal_per_owner on public.circles(owner_id) where personal;

create table public.circle_members (
  circle_id uuid not null references public.circles(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (circle_id, user_id)
);
create index circle_members_user_idx on public.circle_members(user_id);

create table public.commitments (
  id uuid primary key default gen_random_uuid(),
  circle_id uuid not null references public.circles(id) on delete cascade,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 100),
  due_at timestamptz,
  status text not null default 'open' check (status in ('open','completed','missed')),
  proof_path text,
  peer_verified_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);
create index commitments_circle_created_idx on public.commitments(circle_id, created_at desc);
create index commitments_owner_status_idx on public.commitments(owner_id, status);

create table public.score_events (
  id uuid primary key default gen_random_uuid(),
  circle_id uuid not null references public.circles(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  commitment_id uuid not null references public.commitments(id) on delete cascade,
  kind text not null check (kind in ('complete','missed','peer_verified')),
  delta integer not null,
  created_at timestamptz not null default now(),
  unique (commitment_id, kind),
  check ((kind = 'complete' and delta = 10) or (kind = 'missed' and delta = -15) or (kind = 'peer_verified' and delta = 10))
);
create index score_events_circle_idx on public.score_events(circle_id, created_at desc);

-- Helpers (caller identity always from auth.uid())
create or replace function public.is_circle_member(p_circle uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.circle_members m where m.circle_id = p_circle and m.user_id = auth.uid());
$$;

create or replace function public.is_circle_member_text(p_circle text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.circle_members m where m.circle_id::text = p_circle and m.user_id = auth.uid());
$$;

create or replace function public.shares_circle(p_user uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.circle_members a join public.circle_members b on a.circle_id = b.circle_id
    where a.user_id = auth.uid() and b.user_id = p_user);
$$;

-- RLS
alter table public.profiles enable row level security;
alter table public.circles enable row level security;
alter table public.circle_members enable row level security;
alter table public.commitments enable row level security;
alter table public.score_events enable row level security;

revoke all on public.profiles, public.circles, public.circle_members, public.commitments, public.score_events from anon, authenticated;
grant select on public.profiles, public.circles, public.circle_members, public.commitments, public.score_events to authenticated;

create policy profiles_select on public.profiles for select to authenticated
  using (id = (select auth.uid()) or public.shares_circle(id));
create policy circles_select on public.circles for select to authenticated
  using (public.is_circle_member(id));
create policy members_select on public.circle_members for select to authenticated
  using (public.is_circle_member(circle_id));
create policy commitments_select on public.commitments for select to authenticated
  using (public.is_circle_member(circle_id));
create policy score_events_select on public.score_events for select to authenticated
  using (public.is_circle_member(circle_id));

-- RPCs
create or replace function public.bootstrap(p_name text default null)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_circle uuid; v_name text;
begin
  if v_uid is null then raise exception 'not authenticated'; end if;
  v_name := coalesce(nullif(btrim(p_name), ''), 'Player ' || upper(substr(replace(v_uid::text,'-',''), 1, 4)));
  insert into public.profiles(id, display_name) values (v_uid, left(v_name, 40)) on conflict (id) do nothing;
  select id into v_circle from public.circles where owner_id = v_uid and personal;
  if v_circle is null then
    insert into public.circles(name, owner_id, personal) values ('My promises', v_uid, true)
      on conflict (owner_id) where personal do nothing returning id into v_circle;
    if v_circle is null then select id into v_circle from public.circles where owner_id = v_uid and personal; end if;
  end if;
  insert into public.circle_members(circle_id, user_id) values (v_circle, v_uid) on conflict do nothing;
  return v_circle;
end; $$;

create or replace function public.set_display_name(p_name text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  if p_name is null or char_length(btrim(p_name)) not between 1 and 40 then raise exception 'name must be 1-40 characters'; end if;
  update public.profiles set display_name = btrim(p_name) where id = auth.uid();
end; $$;

create or replace function public.create_circle(p_name text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_circle uuid;
begin
  if v_uid is null then raise exception 'not authenticated'; end if;
  if not exists (select 1 from public.profiles where id = v_uid) then raise exception 'profile required'; end if;
  if p_name is null or char_length(btrim(p_name)) not between 1 and 60 then raise exception 'name must be 1-60 characters'; end if;
  insert into public.circles(name, owner_id) values (btrim(p_name), v_uid) returning id into v_circle;
  insert into public.circle_members(circle_id, user_id) values (v_circle, v_uid);
  return v_circle;
end; $$;

create or replace function public.join_circle(p_token uuid)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_circle uuid;
begin
  if v_uid is null then raise exception 'not authenticated'; end if;
  if not exists (select 1 from public.profiles where id = v_uid) then raise exception 'profile required'; end if;
  select id into v_circle from public.circles where invite_token = p_token and not personal;
  if v_circle is null then raise exception 'invite not found'; end if;
  insert into public.circle_members(circle_id, user_id) values (v_circle, v_uid) on conflict do nothing;
  return v_circle;
end; $$;

create or replace function public.create_commitment(p_circle uuid, p_title text, p_due timestamptz default null)
returns public.commitments language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_row public.commitments;
begin
  if v_uid is null then raise exception 'not authenticated'; end if;
  if not public.is_circle_member(p_circle) then raise exception 'not a member of this circle'; end if;
  if p_title is null or char_length(btrim(p_title)) not between 1 and 100 then raise exception 'title must be 1-100 characters'; end if;
  insert into public.commitments(circle_id, owner_id, title, due_at) values (p_circle, v_uid, btrim(p_title), p_due) returning * into v_row;
  return v_row;
end; $$;

create or replace function public.resolve_commitment(p_id uuid, p_outcome text, p_proof_path text default null)
returns public.commitments language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_row public.commitments;
begin
  if v_uid is null then raise exception 'not authenticated'; end if;
  if p_outcome not in ('completed','missed') then raise exception 'invalid outcome'; end if;
  select * into v_row from public.commitments where id = p_id for update;
  if not found or v_row.owner_id <> v_uid or not public.is_circle_member(v_row.circle_id) then raise exception 'commitment not found'; end if;
  if v_row.status <> 'open' then return v_row; end if; -- idempotent: already resolved, no extra points
  if p_proof_path is not null then
    if p_outcome <> 'completed' then raise exception 'proof only for completed'; end if;
    if p_proof_path not like v_row.circle_id::text || '/' || v_uid::text || '/' || v_row.id::text || '/%' then raise exception 'invalid proof path'; end if;
    if not exists (select 1 from storage.objects o where o.bucket_id = 'proofs' and o.name = p_proof_path and o.owner_id = v_uid::text) then
      raise exception 'proof upload not found'; end if;
  end if;
  update public.commitments set status = p_outcome, proof_path = p_proof_path, resolved_at = now() where id = p_id returning * into v_row;
  insert into public.score_events(circle_id, user_id, commitment_id, kind, delta)
    values (v_row.circle_id, v_uid, v_row.id,
            case when p_outcome = 'completed' then 'complete' else 'missed' end,
            case when p_outcome = 'completed' then 10 else -15 end)
    on conflict (commitment_id, kind) do nothing;
  return v_row;
end; $$;

create or replace function public.verify_commitment(p_id uuid)
returns public.commitments language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_row public.commitments;
begin
  if v_uid is null then raise exception 'not authenticated'; end if;
  select * into v_row from public.commitments where id = p_id for update;
  if not found or not public.is_circle_member(v_row.circle_id) then raise exception 'commitment not found'; end if;
  if v_row.owner_id = v_uid then raise exception 'you cannot verify your own proof'; end if;
  if v_row.status <> 'completed' or v_row.proof_path is null then raise exception 'nothing to verify'; end if;
  if v_row.peer_verified_by is not null then return v_row; end if;
  if not exists (select 1 from public.circle_members where circle_id = v_row.circle_id and user_id = v_row.owner_id) then raise exception 'owner left circle'; end if;
  update public.commitments set peer_verified_by = v_uid where id = p_id returning * into v_row;
  insert into public.score_events(circle_id, user_id, commitment_id, kind, delta)
    values (v_row.circle_id, v_row.owner_id, v_row.id, 'peer_verified', 10)
    on conflict (commitment_id, kind) do nothing;
  return v_row;
end; $$;

-- Execute grants: authenticated only
do $$
declare f text;
begin
  foreach f in array array[
    'public.is_circle_member(uuid)','public.is_circle_member_text(text)','public.shares_circle(uuid)',
    'public.bootstrap(text)','public.set_display_name(text)','public.create_circle(text)','public.join_circle(uuid)',
    'public.create_commitment(uuid,text,timestamptz)','public.resolve_commitment(uuid,text,text)','public.verify_commitment(uuid)']
  loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end $$;

-- Storage: private proofs bucket, path <circle>/<user>/<commitment>/<file>
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('proofs', 'proofs', false, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create policy proofs_insert on storage.objects for insert to authenticated
  with check (
    bucket_id = 'proofs'
    and (storage.foldername(name))[2] = (select auth.uid())::text
    and public.is_circle_member_text((storage.foldername(name))[1])
  );
create policy proofs_select on storage.objects for select to authenticated
  using (bucket_id = 'proofs' and public.is_circle_member_text((storage.foldername(name))[1]));

-- Realtime
alter publication supabase_realtime add table public.commitments, public.score_events;
