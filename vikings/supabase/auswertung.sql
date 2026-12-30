-- Vikings – Wie weit kommen neue Spieler? Nur lesen, ändert nichts. Im SQL Editor ausführen, das Ergebnis ist eine Tabelle:
-- je Tag der Anmeldung: wie viele neu kamen, wie viele davon etwas gebaut haben, einen Raubzug gemacht haben,
-- das Vorratshaus haben, am nächsten Tag oder später wiederkamen, und wie viele noch als Gast spielen.
-- Es werden nur Zahlen gezählt; Namen oder E-Mails kommen nicht vor.
select date_trunc('day', u.created_at)::date as tag,
       count(*) as neu,
       count(*) filter (where s.nutzer is not null) as dorf_geladen,
       count(*) filter (where coalesce((s.daten -> 'stufe' ->> 'holzfaeller')::int, 0) >= 1) as erstes_gebaeude,
       count(*) filter (where coalesce((s.daten ->> 'raubzuege')::int, 0) >= 1) as erster_raubzug,
       count(*) filter (where coalesce((s.daten -> 'stufe' ->> 'vorratshaus')::int, 0) >= 1) as vorratshaus,
       count(*) filter (where s.geaendert > u.created_at + interval '20 hours') as kam_wieder,
       count(*) filter (where s.geaendert > u.created_at + interval '7 days') as nach_einer_woche,
       count(*) filter (where coalesce(u.is_anonymous, false)) as noch_gast
  from auth.users u left join public.spielstand s on s.nutzer = u.id
 where u.created_at > now() - interval '60 days'
 group by 1 order by 1 desc;
