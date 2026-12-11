# Facility365 – Technisches Übergabe-Dokument

**Version 2.0 – Dezember 2026**
Zweck: Technische Bestandsaufnahme und Übergabe der technischen Betreuung an einen externen IT-Dienstleister.
Der Dienstleister ist **ausschliesslich Dienstleister** – kein Eigentum an Code, Daten oder Produkt (siehe `docs/legal/Facility365_Partner_Vertrag_NDA.md` im Repo).

---

## 1. Auf einen Blick

| Thema | Stand |
|---|---|
| Produktiv-URL | https://facility365.vercel.app |
| Framework | Next.js 16 (App Router) + React 19 + TypeScript + Tailwind 4 |
| Backend | Supabase (PostgreSQL, Auth, RLS, Storage) |
| Hosting | Vercel (Produktiv-Branch: `main`) |
| Code | Privates GitHub-Repo `cicciokahn1/facility365` |
| DB-Region | Supabase-Projekt `vbghzplnqiqenjllpctj`, Region Stockholm (EU) |
| Migrationen | 34 nummerierte SQL-Migrationen (`supabase/migrations/0001–0034`) |
| Zahlung | Kein Online-Checkout; Abrechnung per manueller Rechnung (Revolut Business) |
| Rechtstexte | AGB, Datenschutz, AVV in `src/lib/legal/texts.ts`, Seite `/legal` |
| Sprachen | DE / FR / IT / EN, vollständig übersetzt (inkl. Einstellungen, Fehler- und Systemmeldungen) |

## 2. Architektur

```
Browser (React-PWA, offline-fähig, installierbar)
   │  HTTPS
   ▼
Vercel (Next.js App)
   ├── Seiten: src/app/(app)/* – interne Module
   ├── src/app/api/* – API-Routen (s. §10)
   └── src/lib/* – Auth, Supabase-Client, i18n, Pakete, Offline-Sync
   │
   ▼
Supabase PostgreSQL
   ├── public-Schema, ~60 Tabellen (34 nummerierte Migrationen)
   ├── Row Level Security auf ALLEN Mandantentabellen
   ├── Supabase Auth (E-Mail/Passwort)
   └── Storage (Fotos, Dokumente)
```

**Wichtige Eigenheiten:**
- **Mandantensystem:** Jeder Datensatz hat `tenant_id`. Zugriff ausschliesslich über RLS-Policies mit `public.current_tenant()`. **Niemals** Policies lockern oder `service_role`-Key im Client verwenden.
- **Offline-Sync:** Die App hält Änderungen lokal (localStorage-Queue) und synchronisiert im Hintergrund; Startdaten werden aus einem lokalen Spiegel sofort angezeigt. Bei Collection-/Schema-Änderungen die Sync-Logik in `src/lib/` mitbedenken.
- **i18n:** Alle Texte aus `src/lib/i18n/dictionary.ts` (DE/FR/IT/EN). Nach Änderungen `npm run dictionary` ausführen – `src/lib/i18n/generated/*` ist generiert, nicht von Hand editieren.
- **Rollen:** `superadmin`, `orgadmin`, `manager`, `mitarbeiter`, `lesend`; Schreibrechte zentral über `may_write()` / `may_delete()`. Eigene Rolle kann nicht herabgestuft werden (Selbstschutz); zusätzlich existiert `/api/fix-role` als Selbstheilung aus der Mitgliedschaft.

## 3. Module und Funktionsumfang (Stand Dezember 2026)

**Kernmodule:** Liegenschaften, Gebäude (mit Stockwerken und Räumen, verknüpft), Anlagen, Wartungen, Kontrollen, Aufträge, Schäden, Rapporte, Inventar, Reinigung, Dokumente, Kunden, Benutzer, Kalender, Papierkorb (Wiederherstellung), Dashboard mit Einstiegs-Panels.

**Spezialmodule:** Zählerstände (mit Jahresverlauf-Chart und CSV-Export), Absenzen/Ferien (inkl. Team-Absenzen und Pflichtenheft-Vertretungen), Garantien, Schädlinge, Winterdienst-Kontrollen, Budgets, Pikettdienst (interne und öffentliche Notfallmeldungen), Gefahren, Sitzungsprotokolle.

**Kunden-Onboarding/Migration:**
- Branchenvorlagen (leere Grundstrukturen) für Immobilienverwaltung, Care, Hospitaly, Industry, Public, Institutionen – erstellen Kunde + Liegenschaft + Gebäude + Geschosse + Räume; Einrichtungsblatt mit 3 Fragen verteilt die Angaben automatisch.
- CSV/Excel-Einlesen (`Liegenschaft;Gebäude;Raum;Anlage;Kategorie`) mit Wiederverwendung bestehender Datensätze.
- Massenlöschen mit Bestätigung über den Papierkorb; Foto-Vorschaubilder in allen Listen.

**Öffentliche Zugänge (ohne Login):**
- `/melden` – Mieter-Schadensmeldung per QR-Code (mit Foto-Upload, mehrstufiger Ablauf); bei Erledigung optional E-Mail an den Mieter (Microsoft Graph, aktuell nicht aktiv).
- `/pikett-melden` – öffentliche Notfallmeldung ans Pikett.
- `/pricing` – Preisseite mit Paketen (DE/FR/IT/EN) und Angebotsformular.

**Systemfunktionen:**
- Web-Push-Benachrichtigungen bei neuer Mieter-Meldung und neuem Auftrag (pro Benutzer konfigurierbar, VAPID).
- Automatische Abmeldung nach Inaktivität (konfigurierbar).
- Sprachwahl auf der Login-Seite wird ins Benutzerkonto übernommen.
- Tastaturbedienung (Schnellerfassung mit Enter), mobile-optimierte Ansichten.
- Einstellungen → Sicherung: Export der Mandantendaten.
- Externe Lese-API `/api/v1` (API-Key) für Mandanten-Datenexport.
- DSGVO: Datenlöschantrag (anonymisiert nach Frist), Auskunftsantrag, Einwilligungen.

## 4. Benötigte Zugänge (Eigentümer stellt bereit)

| System | Zugang | Hinweis |
|---|---|---|
| GitHub | Repo-Collaborator (Write) | github.com/cicciokahn1/facility365 |
| Vercel | Team-Mitglied (Projekt facility365) | vercel.com |
| Supabase | Projekt-Mitglied | Project `vbghzplnqiqenjllpctj` |
| E-Mail | Support-Adresse | für System-/Fehlermeldungen |

**Regel:** Keine Secrets im Git. Alle Keys nur in Vercel-Umgebungsvariablen bzw. lokalen `.env`-Dateien. Der `SUPABASE_SERVICE_ROLE_KEY` darf ausschliesslich serverseitig existieren.

## 5. Umgebungsvariablen

Vorlage: `.env.production.example` im Repo. Aktuell relevant:

```
NEXT_PUBLIC_SUPABASE_URL      # öffentlich, sicher
NEXT_PUBLIC_SUPABASE_ANON_KEY # öffentlich, sicher (RLS schützt)
SUPABASE_SERVICE_ROLE_KEY     # GEHEIM – nur Server
FACILITY365_API_KEY           # für /api/v1 Lese-Schnittstelle
WEB_PUSH_PUBLIC_KEY / _PRIVATE_KEY / _SUBJECT   # Push-Benachrichtigungen
NEXT_PUBLIC_MSAL_CLIENT_ID / _TENANT_ID          # Outlook-Option (aktuell ungenutzt)
```

## 6. Deployment

- Produktiv: `main`-Branch → Vercel.
- **Achtung:** Pushes lösen den Deploy nicht immer zuverlässig aus. Falls nach einem Push nichts passiert:
  - Vercel → Project → **Deployments** → neuester Eintrag → `···` → **Redeploy**, oder
  - **Deploy Hook** einrichten (Settings → Git → Deploy Hooks → Branch `main`).
- Lokale Prüfung vor Push: `npx tsc --noEmit` und `npx eslint` müssen sauber sein.

```bash
git clone … && npm install
npm run dev        # lokale Entwicklung
npx tsc --noEmit   # Typcheck
npm run build      # Produktions-Build
```

## 7. Datenbank / Supabase

- **Migrationen:** `supabase/migrations/0001_*.sql … 0034_absences_warranties_meterreadings.sql` – nummeriert, in Reihenfolge im SQL-Editor ausführbar. Idempotent geschrieben.
- **Wichtig:** Die Migrationen **0027–0030** (Billing-Tabellen, Paket-Guards, Lizenz-Guard) existieren im Repo, wurden aber nach Entscheid des Eigentümers in der Produktiv-DB **zurückgerollt** und sind NICHT aktiv. Nicht einfach nachziehen.
- **Schema-Anker:** `tenants`, `tenant_members`, `tenant_settings` bilden das Mandantengerüst; `current_tenant()` liefert den aktiven Mandanten.
- **Keine destruktiven Änderungen** an bestehenden Tabellen/Spalten ohne Backup + Zustimmung.
- Projekt-URL & Keys: Supabase-Dashboard → Project Settings → API.

## 8. Backups & Datensicherheit

- Supabase macht automatische Backups (je nach Plan). Zusätzlich:
  - In-App: **Einstellungen → Sicherung** exportiert die Mandantendaten.
- Empfehlung: täglicher `pg_dump`-Cron wie in `HOSTING.md` beschrieben.
- Wiederherstellung testen, bevor sie gebraucht wird.

## 9. Sicherheit

- RLS auf allen Mandantentabellen (`force row level security` wo gesetzt) – beim Anlegen neuer Tabellen **immer** Policies mitdenken.
- Auth via Supabase; Passwortregeln: min. 10 Zeichen; optionale Zwei-Faktor-Authentifizierung (TOTP) pro Benutzer.
- Öffentliche Formulare (`/melden`, `/pikett-melden`, `/pricing` Angebotsformular) gehen über API-Routen – Rate-Limiting/Validierung beachten.
- Keine Secrets in Code, Logs, Berichten.
- Session-Hijacking-Schutz: automatischer Logout bei Inaktivität; gerätespezifische Auslogg-Kompatibilität (Laptop/Mobile).

## 10. API-Routen (src/app/api)

| Route | Zweck |
|---|---|
| `damage-report` | öffentliche Mieter-Schadensmeldung (QR-Code) |
| `oncall-report` | öffentliche Notfallmeldung ans Pikett |
| `offer-request` | Angebotsanfrage von der Preisseite |
| `invite` | Benutzer-Einladungen |
| `push` | Web-Push-Verwaltung und Versand |
| `fix-role` | Selbstheilung versehentlich herabgestufter eigener Rolle |
| `fix-plan` | Mandanten-Paket-Korrektur |
| `feedback` | In-App-Feedback |
| `report-assistant` | Rapport-Hilfe (nicht aktiv, keine KI-Funktionen live) |
| `v1` | externe Lese-API mit API-Key |
| `webhooks` | Webhook-Endpunkte |

## 11. Häufige Aufgaben

| Aufgabe | Wo |
|---|---|
| Neuen Kunden-Mandanten anlegen | Supabase → `tenants` + Mitglied in `tenant_members` (oder App-Registrierung) |
| Paket eines Kunden ändern | `tenant_settings.data->>'industryPackage'` (manuell, da Billing-Guard nicht aktiv) |
| Text ändern | `src/lib/i18n/dictionary.ts` → `npm run dictionary` |
| Neue Collection/Tabelle | Migration `00NN_*.sql` + RLS-Policies + Modul-Registrierung |
| Deploy | Push auf `main` → ggf. Redeploy in Vercel (s. §6) |
| Fehleranalyse | Vercel Logs + Supabase Logs + Browser-Konsole |

## 12. Geplante Migration auf Schweizer Infrastruktur

Das eigentliche Ziel der Zusammenarbeit ist die Migration des Betriebs in die Schweiz:

- Hosting und Serverstandort ausschliesslich Schweiz
- Datenbank und sämtliche Kundendaten in der Schweiz (inkl. Speicher/Fotos)
- Schweizer Backups und Datensicherung
- Migration der Anwendung von Vercel auf eine Schweizer Infrastruktur
- Eigenständige Datenbank statt Supabase Stockholm, z. B. Supabase-Region Zürich oder Self-Hosting
- Einrichtung der eigenen Domain `www.facility365.ch`
- Prüfung sämtlicher externer Dienste (Push, Storage, Auth) auf Schweizer/EU-Konformität

`HOSTING.md` im Repo enthält eine erste technische Skizze für Schweizer Self-Hosting-Optionen (Infomaniak/Exoscale + Supabase Zürich) – als Diskussionsgrundlage, nicht als Vorgabe.

**Randbedingung:** Die bestehende Anwendung und der Code bleiben erhalten – keine Neuentwicklung, sondern professionelle Übernahme, Migration und Weiterentwicklung.

## 13. Bekannte Punkte / ehrlicher Stand

- Migrationsdateien 0027–0030 vorhanden, aber nicht aktiv (s. §7) – bei späterem Wunsch wieder einspielbar (Rollback-Skript existiert ebenfalls).
- Die Erledigt-E-Mail an Mieter ist implementiert (Microsoft Graph), aber vorerst deaktiviert – keine Microsoft-365-Anbindung eingerichtet.
- Keine KI-Funktionen aktiv (bewusster Entscheid des Eigentümers).
- Abrechnung erfolgt manuell per Rechnung; ein Online-Checkout ist nicht implementiert.
- `docs/legal/` enthält die Partner-NDA-Vorlage; die massgeblichen Live-Rechtstexte stehen im Code (`texts.ts`).

## 14. Kontakt / Übergabe

- Eigentümer: Francesco Macedonio, Bellach (SO)
- Bei Übernahme: Zugänge gemäss §4 einrichten, eine Teständerung lokal + Deploy durchspielen, Backup-Wiederherstellung einmal testen.
- Fragen zu diesem Dokument: zuerst Repo + dieses Dokument lesen, dann gezielt nachfragen.
