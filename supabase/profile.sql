-- Punktlandung: Profilbild und Status im Chat (Anwesenheit wie bei Discord)
-- In Supabase unter "SQL Editor" einfügen und auf "Run" klicken.
-- Vorher einmal supabase/chat.sql ausführen. Kann gefahrlos mehrmals ausgeführt werden.
--
-- Sichtbarkeit: Profilbild, Anwesenheit und Statusmeldung sieht nur, wer mit einem
-- in mindestens einem Chat ist (Einzel- oder Gruppenchat). Schreiben geht nur über
-- die Funktionen unten und nur für das eigene Profil.
--
-- Anwesenheit:
--   mode  = was man selbst gewählt hat: auto (Standard), idle (Abwesend), dnd (Bitte nicht stören), invisible (Unsichtbar)
--   seen  = was die App meldet: active (offen und benutzt), idle (im Hintergrund oder 10 Min. nichts getan), off (geschlossen)
--   last_seen = letzte Meldung. Ohne Meldung seit gut 2 Minuten gilt man als offline.
--   Unsichtbar: Die Datenbank speichert dann gar keine Meldungen, man wirkt für alle offline.

-- 1) Tabellen
create table if not exists public.profiles (
  user_id      uuid primary key references auth.users (id) on delete cascade,
  mode         text not null default 'auto' check (mode in ('auto', 'idle', 'dnd', 'invisible')),
  seen         text not null default 'off' check (seen in ('active', 'idle', 'off')),
  last_seen    timestamptz,
  status_text  text not null default '' check (char_length(status_text) <= 60),
  status_until timestamptz,                         -- leer = bleibt, bis man sie ändert
  avatar_ver   int not null default 0,              -- 0 = kein Bild; steigt bei jedem neuen Bild
  updated_at   timestamptz not null default now()
);

-- Bild getrennt, damit die häufigen Anwesenheits-Meldungen klein bleiben.
-- Quadratisches JPEG (256 × 256) als data-URL, höchstens ~60 KB.
create table if not exists public.profile_avatars (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       text not null check (
    char_length(data) <= 80000
    and data ~ '^data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$'
  ),
  updated_at timestamptz not null default now()
);

-- 2) Teilen wir einen Chat? (oder bin ich es selbst)
create or replace function public.pl_shares_chat(other uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select other = auth.uid() or exists (
    select 1 from public.chat_members a
    join public.chat_members b on b.chat_id = a.chat_id
    where a.user_id = auth.uid() and b.user_id = other
  );
$$;
revoke all on function public.pl_shares_chat(uuid) from public, anon;
grant execute on function public.pl_shares_chat(uuid) to authenticated;

-- 3) Rechte: nur lesen, und nur Leute aus den eigenen Chats
revoke all on public.profiles, public.profile_avatars from anon, authenticated;
grant select on public.profiles, public.profile_avatars to authenticated;
alter table public.profiles enable row level security;
alter table public.profile_avatars enable row level security;

drop policy if exists "Profile aus eigenen Chats sehen" on public.profiles;
drop policy if exists "Profilbilder aus eigenen Chats sehen" on public.profile_avatars;
create policy "Profile aus eigenen Chats sehen" on public.profiles
  for select to authenticated using (public.pl_shares_chat(user_id));
create policy "Profilbilder aus eigenen Chats sehen" on public.profile_avatars
  for select to authenticated using (public.pl_shares_chat(user_id));

-- 4) Funktionen für die App

-- Anwesenheit melden (die App schickt das jede Minute, beim Wechsel in den Hintergrund und beim Schließen).
-- Gibt die Serverzeit zurück, damit falsch gehende Uhren nichts durcheinanderbringen.
create or replace function public.pl_profile_ping(state text)
returns timestamptz
language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := auth.uid();
  st text := case when state in ('active', 'idle', 'off') then state else 'off' end;
begin
  if me is null then raise exception 'pl_not_signed_in'; end if;
  insert into public.profiles (user_id) values (me) on conflict (user_id) do nothing;
  update public.profiles p
    set seen = case when p.mode = 'invisible' then 'off' else st end,
        last_seen = case when p.mode = 'invisible' then p.last_seen else now() end
    where p.user_id = me;
  return now();
end;
$$;

-- Anwesenheit und Statusmeldung festlegen
create or replace function public.pl_profile_status(mode text, status_text text default '', status_until timestamptz default null)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := auth.uid();
  md text := case when pl_profile_status.mode in ('auto', 'idle', 'dnd', 'invisible') then pl_profile_status.mode else 'auto' end;
  tx text := left(regexp_replace(trim(coalesce(pl_profile_status.status_text, '')), '\s+', ' ', 'g'), 60);
  un timestamptz := case when tx = '' then null else pl_profile_status.status_until end;
begin
  if me is null then raise exception 'pl_not_signed_in'; end if;
  insert into public.profiles (user_id) values (me) on conflict (user_id) do nothing;
  update public.profiles p
    set mode = md,
        seen = case when md = 'invisible' then 'off' else p.seen end,
        status_text = tx,
        status_until = un,
        updated_at = now()
    where p.user_id = me;
end;
$$;

-- Profilbild setzen (leer = entfernen). Pro Person gibt es nur ein Bild; gegen Dauerfeuer höchstens eins alle 10 Sekunden.
create or replace function public.pl_profile_avatar(data text default '')
returns int
language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := auth.uid();
  v int;
begin
  if me is null then raise exception 'pl_not_signed_in'; end if;
  insert into public.profiles (user_id) values (me) on conflict (user_id) do nothing;
  if coalesce(pl_profile_avatar.data, '') = '' then
    delete from public.profile_avatars a where a.user_id = me;
    update public.profiles p set avatar_ver = 0, updated_at = now() where p.user_id = me;
    return 0;
  end if;
  if exists (select 1 from public.profile_avatars a where a.user_id = me and a.updated_at > now() - interval '10 seconds') then
    raise exception 'pl_avatar_slow';
  end if;
  insert into public.profile_avatars (user_id, data, updated_at) values (me, pl_profile_avatar.data, now())
    on conflict (user_id) do update set data = excluded.data, updated_at = now();
  -- Neue Nummer, auch nach dem Entfernen nie eine alte (sonst zeigen andere ein zwischengespeichertes altes Bild)
  update public.profiles p
    set avatar_ver = greatest(p.avatar_ver, (extract(epoch from now()) / 10)::int) + 1, updated_at = now()
    where p.user_id = me
    returning p.avatar_ver into v;
  return v;
end;
$$;

revoke all on function public.pl_profile_ping(text) from public, anon;
revoke all on function public.pl_profile_status(text, text, timestamptz) from public, anon;
revoke all on function public.pl_profile_avatar(text) from public, anon;
grant execute on function public.pl_profile_ping(text) to authenticated;
grant execute on function public.pl_profile_status(text, text, timestamptz) to authenticated;
grant execute on function public.pl_profile_avatar(text) to authenticated;

-- 5) Änderungen live an die Chat-Partner (Realtime; das Bild selbst lädt die App bei Bedarf nach)
do $$
begin
  begin alter publication supabase_realtime add table public.profiles; exception when duplicate_object then null; end;
exception when undefined_object then
  raise notice 'Realtime-Publikation fehlt – Status kommt dann jede Minute statt sofort.';
end;
$$;
