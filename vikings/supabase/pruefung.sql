-- Schutz vor Schummeln bei Überfällen (seit 10.12.). Braucht ueberfall.sql (und clans.sql). Im SQL Editor ausführen,
-- NACHDEM die Edge Function „pruefe-ueberfall“ angelegt ist (supabase/functions/pruefe-ueberfall/index.ts):
-- danach kann kein Handy mehr selbst Runen und Beute melden, nur noch die Edge Function, die den Kampf nachrechnet.
-- Darf mehrfach laufen.

-- Abbild des Opfers im Moment des Sperrens: Dorf und Lager, gegen die der Angreifer wirklich gekämpft hat
alter table public.spieler add column if not exists ziel_abbild jsonb;
revoke update (ziel_abbild) on public.spieler from authenticated, anon;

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

-- Nur für die Edge Function (Rolle service_role): verbucht das nachgerechnete Ergebnis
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

revoke all on function public.melde_ueberfall_geprueft(uuid, uuid, int, jsonb, int, jsonb) from public, anon, authenticated;
do $$ begin grant execute on function public.melde_ueberfall_geprueft(uuid, uuid, int, jsonb, int, jsonb) to service_role;
exception when undefined_object then null; end $$;
-- das alte Melden (das Handy nennt Runen und Beute selbst) ist ab jetzt gesperrt
revoke execute on function public.melde_ueberfall(uuid, int, jsonb, int, jsonb) from authenticated;
