-- Vikings – das ganze Dorf auf dem Server (seit 10.12., Wunsch des Users: „alles auf den Server, damit es klappt“).
-- Im SQL Editor ausführen, NACHDEM die Edge Function „dorf“ angelegt ist (supabase/functions/dorf/index.ts).
-- Braucht ueberfall.sql, namen.sql, clans.sql und bots.sql. Darf mehrfach laufen. Enthält keine Schlüssel.
-- Danach können Handys ihren Spielstand, ihr Dorf und ihr Lager nur noch LESEN. Schreiben darf nur der Server
-- (Rolle service_role, die nur die Edge Function hat). Auch Runen, Beute und Ruhm meldet nur noch der Server.
-- (Ersetzt pruefung.sql, die nie ausgeführt werden musste.)

-- ---------- Spielstand: nur lesen ----------
alter table public.spielstand add column if not exists version int not null default 0;
alter table public.spielstand enable row level security;
do $$ declare p record; begin
  for p in select policyname from pg_policies where schemaname = 'public' and tablename = 'spielstand' loop
    execute format('drop policy %I on public.spielstand', p.policyname);
  end loop;
end $$;
create policy "spielstand lesen" on public.spielstand for select to authenticated using (nutzer = auth.uid());
revoke all on public.spielstand from anon, authenticated;
grant select on public.spielstand to authenticated;

-- ---------- Dorf und Lager der Spieler: nur der Server schreibt ----------
revoke insert, update on public.spieler from authenticated;
grant insert (id, name) on public.spieler to authenticated;     -- Namen wählen (Konten von vor dem 6.12.)
grant update (name, geaendert) on public.spieler to authenticated;

-- Abbild des Opfers im Moment des Sperrens: Dorf und Lager, gegen die der Angreifer wirklich gekämpft hat
alter table public.spieler add column if not exists ziel_abbild jsonb;
create or replace function public.merke_ziel() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.gesperrt_von is not null and new.gesperrt_von is distinct from old.gesperrt_von then
    new.ziel_abbild := jsonb_build_object('dorf', old.dorf, 'lager', old.lager);
  end if;
  return new;
end $$;
drop trigger if exists merke_ziel on public.spieler;
create trigger merke_ziel before update on public.spieler for each row execute function public.merke_ziel();

-- ---------- Stand speichern (nur Server): mit Versionsprüfung gegen zwei Geräte gleichzeitig ----------
-- alte_version = Version beim Laden (0 = es gab noch keine Zeile). Gibt die neue Version zurück, null bei Konflikt.
create or replace function public.nimm_stand(nutzer uuid, alte_version int, daten jsonb, dorf jsonb, lager jsonb)
returns int
language plpgsql security definer set search_path = public as $$
declare neu int;
begin
  if alte_version = 0 and not exists (select 1 from public.spielstand s where s.nutzer = nimm_stand.nutzer) then
    insert into public.spielstand (nutzer, daten, geaendert, version) values (nutzer, daten, now(), 1)
      on conflict do nothing returning version into neu;
  else
    update public.spielstand s set daten = nimm_stand.daten, geaendert = now(), version = s.version + 1
      where s.nutzer = nimm_stand.nutzer and s.version = alte_version returning s.version into neu;
  end if;
  if neu is not null then
    update public.spieler p set dorf = nimm_stand.dorf, lager = nimm_stand.lager, geaendert = now() where p.id = nimm_stand.nutzer;
  end if;
  return neu;
end $$;

-- ---------- Überfall verbuchen (nur Server): Beute höchstens 20 % des Lagers beim Sperren und was noch da ist ----------
create or replace function public.melde_ueberfall_geprueft(angreifer uuid, opfer uuid, seed int, eingaben jsonb, runen int, beute jsonb)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare ich public.spieler; o public.spieler; k text; erlaubt jsonb := '{}'; n int; r int := greatest(0, least(3, runen)); lager jsonb;
begin
  select * into ich from public.spieler s where s.id = angreifer;
  select * into o from public.spieler s where s.id = opfer for update;
  if ich.id is null or o.id is null then raise exception 'unbekannter Spieler'; end if;
  if o.gesperrt_von is distinct from ich.id or o.gesperrt_bis < now() - interval '5 minutes' then raise exception 'kein laufender Überfall'; end if;
  lager := coalesce(o.ziel_abbild -> 'lager', o.lager);
  foreach k in array array['holz', 'lehm', 'eisen', 'gold'] loop
    n := least(greatest(coalesce((beute ->> k)::numeric, 0), 0), floor(coalesce((lager ->> k)::numeric, 0) * 0.2),
               coalesce((o.lager ->> k)::numeric, 0))::int;
    erlaubt := erlaubt || jsonb_build_object(k, n);
  end loop;
  update public.spieler s set
    lager = (select jsonb_object_agg(e.key, greatest(0, coalesce((o.lager ->> e.key)::numeric, 0) - (e.value)::numeric)) from jsonb_each_text(erlaubt) e),
    ruhm = greatest(0, s.ruhm - 5 * r),
    schutz_bis = case when r > 0 then now() + interval '8 hours' else s.schutz_bis end,
    gesperrt_bis = now(), gesperrt_von = null, ziel_abbild = null
  where s.id = o.id;
  update public.spieler s set ruhm = s.ruhm + 10 * r where s.id = ich.id;
  insert into public.ueberfall (angreifer, angreifer_name, opfer, seed, eingaben, runen, beute, ruhm)
    values (ich.id, ich.name, o.id, seed, eingaben, r, erlaubt, 10 * r);
  return jsonb_build_object('runen', r, 'beute', erlaubt);
end $$;

-- ---------- Sieg gegen ein Computer-Dorf (nur Server): wie melde_bot_sieg, aber für einen genannten Spieler ----------
create or replace function public.melde_bot_sieg_geprueft(wer uuid, bot int, runen int)
returns int
language plpgsql security definer set search_path = public as $$
declare r int := greatest(0, least(3, runen)); n int; neu int;
begin
  if not exists (select 1 from public.spieler s where s.id = wer) then return null; end if;
  select count(*) into n from public.bot_sieg b where b.spieler = wer and b.zeit > now() - interval '1 day';
  if n >= 10 or r = 0 then select s.ruhm into neu from public.spieler s where s.id = wer; return neu; end if;
  insert into public.bot_sieg (spieler, bot, runen) values (wer, bot, r);
  update public.spieler s set ruhm = s.ruhm + 10 * r where s.id = wer returning s.ruhm into neu;
  delete from public.bot_sieg b where b.zeit < now() - interval '7 days';
  return neu;
end $$;

-- ---------- Rechte: das alles nur für den Server; das Handy meldet nichts mehr selbst ----------
revoke all on function public.nimm_stand(uuid, int, jsonb, jsonb, jsonb) from public, anon, authenticated;
revoke all on function public.melde_ueberfall_geprueft(uuid, uuid, int, jsonb, int, jsonb) from public, anon, authenticated;
revoke all on function public.melde_bot_sieg_geprueft(uuid, int, int) from public, anon, authenticated;
do $$ begin
  grant execute on function public.nimm_stand(uuid, int, jsonb, jsonb, jsonb) to service_role;
  grant execute on function public.melde_ueberfall_geprueft(uuid, uuid, int, jsonb, int, jsonb) to service_role;
  grant execute on function public.melde_bot_sieg_geprueft(uuid, int, int) to service_role;
  grant select, insert, update on public.spielstand to service_role;
  grant select on public.spieler to service_role;
exception when undefined_object then null; end $$;
revoke execute on function public.melde_ueberfall(uuid, int, jsonb, int, jsonb) from public, authenticated;
revoke execute on function public.melde_bot_sieg(int, int) from public, authenticated;
