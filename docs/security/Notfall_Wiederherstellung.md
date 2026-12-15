# Facility365 – Notfall- und Wiederherstellungskonzept

**Version 1.0 – Dezember 2026**
Zweck: Was passiert bei einem Ausfall oder Datenverlust – und wie schnell ist die App wieder da.

---

## 1. Wo die Daten liegen

| Was | Wo | Sicherung |
|---|---|---|
| Kundendaten (Liegenschaften, Anlagen, Aufträge …) | Supabase PostgreSQL, Region Stockholm (EU) | tägliche automatische Sicherung + App-eigene Sicherung |
| Fotos und Dokumente | Supabase Storage (EU) | in der täglichen Sicherung enthalten |
| Programmcode | GitHub (privat) + Vercel | jederzeit neu deploybar |
| Tägliche Vollsicherung (JSON) | Supabase Storage Bucket `backups` | täglich um 03:00 automatisch (`/api/cron/backup`) |

## 2. Sicherungen im Detail

**Automatisch, ohne Zutun:**
1. **Tägliche JSON-Vollsicherung** aller Tabellen in den Supabase-Speicher (`backups/YYYY-MM-DD/facility365-backup.json`), ausgelöst durch Vercel Cron um 03:00 Uhr. Dateien sind nicht öffentlich.
2. **Supabase-eigene Backups** der Datenbank (je nach Supabase-Plan, bei paid Plan täglich mit Point-in-Time-Recovery).

**Manuell, zusätzlich:**
- In der App: **Einstellungen → Sicherung** – vollständiger Export der eigenen Mandantendaten als Datei. Empfehlung: monatlich ausführen und die Datei an einem sicheren Ort ablegen (externe Festplatte oder geschützter Cloud-Ordner).

## 3. Wiederherstellung

| Szenario | Vorgehen | Zielzeit |
|---|---|---|
| Einzelne Einträge versehentlich gelöscht | **Papierkorb** in der App → wiederherstellen | sofort |
| Mandantendaten beschädigt/verloren | JSON-Sicherung aus dem Backup-Bucket einspielen (Import-Funktion Einstellungen → Sicherung) | wenige Stunden |
| Ganze Datenbank verloren | Supabase-Backup wiederherstellen, danach JSON-Vollsicherung ergänzen | 1 Arbeitstag |
| Vercel/Hosting defekt | Neues Deployment aus GitHub; alle Daten bleiben in Supabase | wenige Stunden |
| Kompletter Neuanfang auf neuer Infrastruktur | Code aus GitHub + Migrationen aus `supabase/migrations` + letzte JSON-Vollsicherung einspielen | 1–2 Arbeitstage |

**Wichtig:** Die Wiederherstellung aus der JSON-Sicherung muss einmal pro Halbjahr getestet werden (Testmandant). Termin eintragen: jeweils Januar und Juli.

## 4. Verfügbarkeitsüberwachung

- Endpunkt `/api/health` prüft App und Datenbank und ist für eine externe Überwachung (z. B. UptimeRobot, kostenlos) vorgesehen.
- Bei einem Ausfall erhält der Eigentümer eine Nachricht und kann handeln.

## 5. Notfallkontakte und Verantwortung

| Rolle | Wer |
|---|---|
| Eigentümer, Entscheidung | Francesco Macedonio |
| Technischer Betrieb derzeit | Vercel + Supabase (Managed Services) |
| Zugriffe verwaltet | Eigentümer (GitHub, Vercel, Supabase) |

**Beim Ausfall, in dieser Reihenfolge:**
1. `/api/health` prüfen – liegt es an der Datenbank oder der App?
2. Vercel-Dashboard: letztes Deployment – bei Fehler «Redeploy» des letzten funktionierenden Standes.
3. Supabase-Dashboard: Projektstatus prüfen.
4. Wenn Daten betroffen: Wiederherstellung gemäss Abschnitt 3.

## 6. Was NICHT in diesem Konzept ist

- Kein 24/7-Bereitschaftsdienst: Bei einem Ausfall am Wochenende kann die Wiederherstellung bis zum nächsten Arbeitstag dauern. Für Pilotkunden ist das akzeptabel und muss ehrlich kommuniziert werden.
