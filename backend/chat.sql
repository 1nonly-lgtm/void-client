-- Void Client 3: czat ze znajomymi (launcher i gra). Wklej w Supabase → SQL Editor → Run.
-- Pisać można tylko do wzajemnych znajomych. Token Minecrafta sprawdza void_whoami (schema.sql).
-- Wiadomości: maks. 300 znaków, 20 na minutę, kasowane po 30 dniach.

create table if not exists public.void_messages (
  id bigint generated always as identity primary key,
  sender uuid not null references public.void_players(uuid) on delete cascade,
  receiver uuid not null references public.void_players(uuid) on delete cascade,
  body text not null check (length(body) between 1 and 300),
  created_at timestamptz not null default now(),
  read_at timestamptz
);
create index if not exists void_messages_inbox_idx on public.void_messages (receiver, read_at, id);
create index if not exists void_messages_sender_idx on public.void_messages (sender, created_at);
alter table public.void_messages enable row level security;

create or replace function public.void_msg_send(p_token text, p_to uuid, p_body text)
returns jsonb
language plpgsql security definer
set search_path = public, extensions
as $$
declare me public.void_tokens; b text; n int; r public.void_messages;
begin
  me := public.void_whoami(p_token);
  b := btrim(regexp_replace(coalesce(p_body, ''), '[[:cntrl:]]+', ' ', 'g'));
  if length(b) = 0 then raise exception 'Pusta wiadomość'; end if;
  b := left(b, 300);
  if not exists (select 1 from public.void_friends a join public.void_friends c on c.owner = a.friend and c.friend = a.owner
                 where a.owner = me.uuid and a.friend = p_to) then
    raise exception 'Możesz pisać tylko do znajomych';
  end if;
  select count(*) into n from public.void_messages where sender = me.uuid and created_at > now() - interval '1 minute';
  if n >= 20 then raise exception 'Za szybko – poczekaj chwilę'; end if;
  insert into public.void_messages(sender, receiver, body) values (me.uuid, p_to, b) returning * into r;
  if random() < 0.02 then delete from public.void_messages where created_at < now() - interval '30 days'; end if;
  return jsonb_build_object('id', r.id, 'at', r.created_at);
end $$;

-- Rozmowa z jednym znajomym: ostatnie 50 wiadomości (albo nowsze niż p_after). Oznacza je jako przeczytane.
create or replace function public.void_msg_list(p_token text, p_with uuid, p_after bigint default 0)
returns table(id bigint, mine boolean, body text, created_at timestamptz)
language plpgsql security definer
set search_path = public, extensions
as $$
#variable_conflict use_column
declare me public.void_tokens;
begin
  me := public.void_whoami(p_token);
  update public.void_messages set read_at = now() where receiver = me.uuid and sender = p_with and read_at is null;
  return query
  select x.id, x.mine, x.body, x.created_at from (
    select m.id, m.sender = me.uuid as mine, m.body, m.created_at from public.void_messages m
    where ((m.sender = me.uuid and m.receiver = p_with) or (m.sender = p_with and m.receiver = me.uuid))
      and m.id > coalesce(p_after, 0)
    order by m.id desc limit 50) x
  order by x.id;
end $$;

-- Nieprzeczytane wiadomości do mnie (powiadomienia i licznik przy znajomym). Maks. 100.
create or replace function public.void_msg_inbox(p_token text)
returns table(id bigint, sender uuid, name text, body text, created_at timestamptz)
language plpgsql security definer
set search_path = public, extensions
as $$
#variable_conflict use_column
declare me public.void_tokens;
begin
  me := public.void_whoami(p_token);
  return query
  select m.id, m.sender, p.name, m.body, m.created_at from public.void_messages m
  join public.void_players p on p.uuid = m.sender
  where m.receiver = me.uuid and m.read_at is null
  order by m.id limit 100;
end $$;

revoke all on function public.void_msg_send(text, uuid, text) from public;
revoke all on function public.void_msg_list(text, uuid, bigint) from public;
revoke all on function public.void_msg_inbox(text) from public;
grant execute on function public.void_msg_send(text, uuid, text) to anon, authenticated;
grant execute on function public.void_msg_list(text, uuid, bigint) to anon, authenticated;
grant execute on function public.void_msg_inbox(text) to anon, authenticated;
