-- Vikings: dein altes Dorf nach dem Prüfen zurückholen
-- Nur EIN Dorf wird geändert: das mit dem Namen unten. Alle anderen bleiben, wie sie sind.
-- 1. Unten zwischen den Strichen deinen Wikinger-Namen eintragen. 2. Auf Run tippen. 3. Spiel ganz schließen und neu öffnen.

select set_config('testdorf.name', 'DEIN-NAME', false);

do $$
declare n int; ich uuid; alt jsonb; jetzt jsonb;
begin
  select count(*) into n from public.spieler s where lower(s.name) = lower(trim(current_setting('testdorf.name')));
  if n <> 1 then raise exception 'Kein Dorf mit dem Namen "%" gefunden. Es wurde nichts geändert.', current_setting('testdorf.name'); end if;
  select s.id into ich from public.spieler s where lower(s.name) = lower(trim(current_setting('testdorf.name')));
  select t.daten into alt from public.testdorf_sicherung t where t.nutzer = ich;
  if alt is null then raise exception 'Für diesen Namen gibt es keine Sicherung. Es wurde nichts geändert.'; end if;
  select p.daten into jetzt from public.spielstand p where p.nutzer = ich for update;
  if jetzt ? 'kaeufe' then alt := alt || jsonb_build_object('kaeufe', jetzt -> 'kaeufe'); end if;   -- schon gutgeschriebene Käufe nie ein zweites Mal
  if exists (select 1 from public.kauf k where k.nutzer = ich and k.produkt = 'vikings.arbeiter3') then alt := alt || '{"arbeiter3": true}'::jsonb; end if;
  update public.spielstand p set version = p.version + 1, geaendert = now(), daten = alt - 'laufend' where p.nutzer = ich;
  update public.spieler s set schutz_bis = now() where s.id = ich;
  delete from public.testdorf_sicherung t where t.nutzer = ich;
end $$;

select 'fertig' as ergebnis;
