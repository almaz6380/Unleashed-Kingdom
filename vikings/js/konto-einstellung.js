// Zugang zum Online-Dienst Supabase für das Konto (seit 6.12.). Hier stehen nur die Projekt-Adresse und der
// ÖFFENTLICHE Schlüssel (anon / publishable): Der darf im Spiel stehen, die Zeilen-Regeln in der Datenbank schützen
// die Spielstände. Der geheime Schlüssel (service_role / secret) kommt NIE hierher und nie ins Repo.
// Leer = Konto noch nicht eingerichtet, das Spiel läuft wie bisher nur auf dem Handy.
export const SUPABASE = {
  adresse: 'https://xzvwabchieabtddkpewk.supabase.co',
  schluessel: 'sb_publishable_brP7l3GitOwkjjCW-rjOrg_CNiR8f7v',   // öffentlicher Schlüssel (publishable)
};
