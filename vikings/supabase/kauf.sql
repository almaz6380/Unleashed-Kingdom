-- Käufe im Shop (seit 15.12.): jede von Apple bzw. Google geprüfte Transaktion einmal, damit derselbe Kauf nie zwei
-- Konten gutgeschrieben wird. Schreibt nur die Edge Function „dorf“ (service_role); Handys sehen die Tabelle nicht.
-- Im Supabase SQL Editor ausführen (nach server.sql), danach loeschen.sql erneut. Darf mehrfach laufen.
-- Gespeichert: Transaktionsnummer des Stores, Konto, Produkt, Plattform, Test oder echt, Zeit. Keine Zahlungsdaten
-- (die hat nur Apple bzw. Google). Beim Löschen des Kontos verschwinden die Zeilen mit (loeschen.sql).
create table if not exists public.kauf (
  transaktion text primary key check (length(transaktion) between 4 and 120),
  nutzer uuid not null,
  produkt text not null check (length(produkt) <= 40),
  plattform text not null check (plattform in ('ios', 'android')),
  umgebung text,
  zeit timestamptz not null default now()
);
create index if not exists kauf_nutzer on public.kauf (nutzer);
alter table public.kauf enable row level security;
revoke all on public.kauf from public, anon, authenticated;
grant select, insert on public.kauf to service_role;
