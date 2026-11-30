# Saisonplan Lucas Fritz · BB Sports Management

Wochenkalender 01.09.2026 – 31.08.2027 für Lucas Fritz (#72, Torhüter, Lukko U18 und U20) mit Spielen, Goalie-Statistik, Trainingsphasen, Tagesfokus, Trainingsprogramm, Belastung (RPE × Minuten) und Wochennotizen. Läuft als statische Seite auf GitHub Pages, ohne Claude. Gleiche Technik wie der Kalender von Leo Woborsky; beide teilen sich ein Supabase-Projekt, getrennt über die `planId`.

## 1. Online stellen (GitHub Pages)

Repository → **Settings → Pages** → Source „Deploy from a branch“, Branch `main`, Ordner `/ (root)` → Save. Nach 1–2 Minuten: `https://seppo-glitch.github.io/lucas-saisonplan/`.

Das Repository ist öffentlich (kostenloses GitHub-Konto). Spielplan und Name sind damit öffentlich einsehbar; die Seite ist für Suchmaschinen gesperrt. Lucas' Einträge liegen nie im Repository, sondern in Supabase.

## 2. Speichern und Bearbeitungs-Code

Plan-ID `lucas-fritz-2026-27` im Supabase-Projekt „Leo Kalender“. Jeder mit dem Link sieht den Plan, bearbeiten kann nur, wer den **Bearbeitungs-Code** kennt.

**Code setzen** (Supabase → SQL Editor, `HIER-EIGENEN-CODE` ersetzen, mind. 10 Zeichen, anderer Code als bei Leo):

```sql
update public.plans
set edit_code_hash = extensions.crypt('HIER-EIGENEN-CODE', extensions.gen_salt('bf'))
where plan_id = 'lucas-fritz-2026-27';
```

Zum Wechseln einfach erneut ausführen; alle Geräte mit dem alten Code werden gesperrt. Nach 10 falschen Codes in 15 Minuten ist Bearbeiten für 15 Minuten gesperrt.

⚠️ Alles, was eingetragen wird, ist für jeden mit dem Link sichtbar. Lucas ist minderjährig: keine Verletzungs-, Gesundheits- oder Schuldetails in Notizen schreiben. Nur privat machen: in `plans` `is_public` auf `false` setzen.

## 3. Spiele und Goalie-Statistik

- **Spielplan:** alle künftigen Spiele von Lukko U18 (U18 SM-sarja) und Lukko U20 (U20 SM-sarja). Vergangene Spiele bleiben nur stehen, wenn Lucas im Spielbericht stand (Start, Einwechslung oder Backup).
- **Zwei Spiele am selben Tag:** Die Karte zeigt Lucas' Spiel groß, das andere als „Auch heute“. Unter „Gespielt für“ lässt sich wechseln; der Import setzt das automatisch.
- **Automatischer Import:** Die Supabase-Funktion `sync-leijonat-stats` liest nach jedem Spiel den offiziellen Spielbericht im Leijonat-Tulospalvelu und trägt ein: Ergebnis (inkl. n.V./n.P.), Einsatz (Start/Eingewechselt/Backup), Schüsse aufs Tor, Saves, Gegentore, Eiszeit, Entscheidung (Sieg/Niederlage nach NHL-Regel) und Shutout. Gegentore zählen nur, solange Lucas im Tor stand; Empty-Net-Tore, aberkannte Tore und Penaltyschießen zählen nicht. Läuft täglich um 23:50, 01:40 und 09:10 Uhr finnischer Zeit (21:50, 23:40, 07:10 UTC). Neue Teilserien (Playoffs) findet die Funktion selbst, solange Lukko dort spielt.
- **Manuell** (Testspiele, Turniere, Nationalteam): in der Spielkarte Einsatz, Schüsse, Gegentore und Eiszeit eintragen. Saves rechnet der Kalender aus Schüssen − Gegentore, wenn das Feld leer bleibt. Shutout gilt bei 0 Gegentoren, Start und mindestens 60:00 Eiszeit.
- **Saisonbilanz:** getrennt für U18, U20 und gesamt: GP (Starts), S-N-OTL, SA, GA, SV%, GAA (Gegentore pro 60 Min.), Shutouts, Backup-Einsätze, Ø eigene Note, dazu die letzten 8 Einsätze mit Link zum Spielbericht.
- **Eigene Bewertung** pro Spiel: Note 1–10 und Kommentar.
- **Spielplan-Abgleich und Import-Überwachung** wie bei Leo: Abweichungen vom Liga-Spielplan erscheinen mit Knopf „Mit Liga abgleichen“; wer bearbeiten darf, sieht einen roten Hinweis, wenn der Import hängt. Optionaler E-Mail-Alarm über `RESEND_API_KEY` und `ALERT_EMAIL` (Supabase → Edge Functions → Secrets).
- Manuell nachladen: `select public.trigger_leijonat_sync(true);` im SQL Editor.

## 4. Phasen

Standard: Saison 01.09.2026–15.04.2027, Urlaub 16.–30.04., Sommertraining Mai–Juli, Eis-Vorbereitung August. Lucas oder der Coach passen das unter „Planung anpassen“ an (Camps, Lehrgänge, Urlaub). Bei Überschneidung gilt Camp vor Urlaub vor Übergang vor Saison/Sommertraining.

## 5. Pflege

- **Spielerangaben, Standardphasen, Gegnerliste:** `plan.js`.
- **Vereinslogos:** als `logos/KÜRZEL.png` hochladen (Kürzel aus `plan.js → teams`, Lukko selbst als `LUK.png`). Fehlt eine Datei, erscheint das Kürzel.
- **Neue Saison:** in `supabase/functions/sync-leijonat-stats/index.ts` `season` (2028 = Saison 2027/28), `from`/`to` und bei Bedarf die Level-IDs anpassen; in `plan.js` Zeitraum und `report`-Link.

## 6. Handy und PDF

Seite in Safari/Chrome öffnen → „Zum Home-Bildschirm“. „Drucken / PDF“ druckt die aktuelle Woche auf A4 quer.
