-- Public, anonymised activity feed + stats for the landing page.
-- Exposes only event kind, delta, time and a hashed handle: no titles, names, circle or user IDs.
create or replace function public.public_feed(p_limit int default 12)
returns table(kind text, delta int, created_at timestamptz, handle text)
language sql stable security definer set search_path = '' as $$
  select e.kind, e.delta, e.created_at, 'Player ' || upper(substr(md5(e.user_id::text), 1, 4))
  from public.score_events e
  order by e.created_at desc
  limit least(greatest(coalesce(p_limit, 12), 1), 30);
$$;

create or replace function public.public_stats()
returns table(players bigint, promises bigint, kept_today bigint, peer_verified bigint)
language sql stable security definer set search_path = '' as $$
  select
    (select count(*) from public.profiles),
    (select count(*) from public.commitments),
    (select count(*) from public.score_events where kind = 'complete'
       and created_at >= date_trunc('day', now() at time zone 'America/Toronto') at time zone 'America/Toronto'),
    (select count(*) from public.score_events where kind = 'peer_verified');
$$;

revoke execute on function public.public_feed(int), public.public_stats() from public;
grant execute on function public.public_feed(int), public.public_stats() to anon, authenticated;
