# Anbindung an die zentrale LANGUWAY-Plattform (Stand 3. Dez. 2026)

Der Code ist vorbereitet und **inaktiv**, bis `central-config.js` echte Werte enthält. Es wurde nichts erfunden und nichts am bestehenden Konto-System (Schema `german`) verändert.

## Was von der Zentrale gebraucht wird
1. Project URL (`https://xxxx.supabase.co`) und öffentlicher anon/publishable Key (nie den service-role Key).
2. Entscheidung: LANGUWAY ID (Supabase Auth, E-Mail + Passwort) ja/nein -> `auth: true`.
3. Für Push: VAPID-Schlüsselpaar (öffentlicher Schlüssel -> `vapidPublicKey`), Edge Function zum Senden.
4. Adresse der Seite „MY LANGUWAY ACCOUNT“ -> `accountUrl`.
5. Die Domain in `connect-src` der Content-Security-Policy in `index.html` eintragen (sonst blockiert der Browser die Verbindung; die Konsole zeigt dann einen Hinweis).

## Vertrag der Zentrale (RPC-Funktionen, alle mit Row Level Security; `site_id` ∈ english|spanish|german|french)
| Funktion | Aufrufer | Zweck |
|---|---|---|
| `site_progress_get(p_site text)` -> jsonb | angemeldet | Lernstand NUR dieser Seite für `auth.uid()` |
| `site_progress_put(p_site text, p_data jsonb)` | angemeldet | speichert Lernstand (Tabelle `site_progress(user_id, site_id, data, updated_at)`, PK `(user_id, site_id)`) |
| `site_issue_cert(p_site, p_kind, p_n)` / `site_verify_cert(p_site, p_code)` | angemeldet / anon | gleiche JSON-Antwort wie `german_issue_cert` / `german_verify` |
| `site_delete_my_data(p_site)` | angemeldet | löscht Daten dieser Seite |
| `central_log(p_site, p_events jsonb)` | anon | anonyme Ereignisse (Feld `n`, `s`, `d`, `b`, `ui`, `ab`, `day`, `load`…); Validierung: Länge, Anzahl ≤ 100, nur erlaubte Schlüssel |
| `central_log_error(p_site, p_errors jsonb)` | anon | bereinigte Fehlermeldungen |
| `site_push_subscribe(p_site, p_sub jsonb)` / `site_push_unsubscribe(p_site, p_endpoint)` | angemeldet | Web-Push-Abos |

RLS-Beispiel: `create policy own on site_progress using (user_id = auth.uid()) with check (user_id = auth.uid());`.
Admin-Dashboard: eigene Rolle/Tabelle `admins`, Lesezugriff nur über `security definer`-Views mit Prüfung; normale Nutzer haben keinen Zugriff.

## Was lokal schon funktioniert und getestet ist (mit Test-Server, nicht mit der echten Zentrale)
Login/Registrierung/Abmelden über die Auth-API, Lernstand pro Seite lesen/schreiben, anonyme Ereignisse und bereinigte Fehler senden (nur nach Einwilligung und Schalter), Ausschalten stoppt Senden.
Noch NICHT getestet/umgesetzt: echte Zentrale, Realtime, Edge Functions, Push-Zustellung, Sentry, Admin-Dashboard.
