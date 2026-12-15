# Facility365 – Sicherheits-Status (für Kunden, Auditoren und Partner)

**Stand: Dezember 2026** – Dieses Dokument beantwortet die üblichen Fragen eines Security-Reviews ehrlich und konkret.

---

## 1. Mandantentrennung

- Jeder Datensatz trägt eine Mandanten-Kennung (`tenant_id`).
- Die Trennung wird **auf Datenbankebene erzwungen** (PostgreSQL Row Level Security, `force row level security`): Selbst bei einem Fehler im Anwendungscode kann ein Kunde physikalisch nicht auf fremde Daten zugreifen – die Datenbank verweigert es.
- Alle Tabellen haben Lese-/Schreib-/Lösch-Regeln, die an die Mitgliedschaft und Rolle des angemeldeten Benutzers gebunden sind.
- Öffentliche Formulare (Mieter-Meldung per QR-Code, Pikett-Notfall) laufen über abgesicherte Server-Endpunkte mit Validierung; sie können ausschliesslich neue Meldungen anlegen, nie bestehende Daten lesen.

## 2. Anmeldung und Zugriff

- Anmeldung über Supabase Auth (E-Mail/Passwort, min. 10 Zeichen).
- **Zwei-Faktor-Authentifizierung (TOTP)** eingebaut, pro Benutzer aktivierbar – empfohlen für Administratoren.
- Automatische Abmeldung nach Inaktivität (konfigurierbar).
- Rollenmodell: Inhaber (orgadmin), Manager, Mitarbeiter, nur lesend – Schreibrechte zentral geprüft (`may_write`/`may_delete`) sowohl in der Anwendung als auch in den Datenbankregeln.
- Benutzer können die eigene Rolle nicht herabstufen (Schutz vor Selbstaussperrung); Deaktivierung des eigenen Kontos ist gesperrt.
- Einladungen laufen über signierte, zeitlich begrenzte Einladungslinks.

## 3. Verschlüsselung

- Übertragung: ausschliesslich HTTPS/TLS (Vercel + Supabase erzwingen TLS).
- Speicherung: Supabase verschlüsselt Datenbank und Speicher at-rest (AES-256, Stand des Anbieters).
- Passwörter: gehasht durch Supabase Auth (bcrypt), nie im Klartext.

## 4. Abhängigkeiten und Schwachstellenmanagement

- **Stand Dezember 2026: `npm audit` = 0 bekannte Schwachstellen** (nach Aktualisierung aller Pakete, inkl. Next.js 16.5 und jspdf 4.2).
- Vorgehen: Bei jeder grösseren Änderung wird `npm audit` ausgeführt; kritische Schwachstellen werden zeitnah aktualisiert.
- TypeScript strict über das ganze Projekt; jede Änderung muss Typcheck und Lint bestehen.

## 5. Protokollierung

- Änderungen an Daten werden im Aktivitäten-Verlauf je Mandant nachvollziehbar protokolliert.
- Gelöschte Einträge landen zuerst im Papierkorb (Wiederherstellung möglich) statt sofort endgültig gelöscht zu werden.

## 6. Datenschutz (DSG)

- Datenstandorte derzeit: EU (Supabase Stockholm, Vercel Frankfurt). Migration in die Schweiz ist als nächster Schritt geplant.
- Rechtstexte vorhanden: AGB, Datenschutzerklärung, Auftragsverarbeitungsvertrag (AVV) – in der App unter `/legal`.
- Betroffenenrechte umgesetzt: Auskunftsantrag, Datenlöschantrag mit Anonymisierung nach Frist, Einwilligungen.
- Mieter-Meldungen erfassen nur notwendige Daten; E-Mail-Versand an Mieter ist derzeit deaktiviert.

## 7. Verfügbarkeit und Backups

- Tägliche automatische JSON-Vollsicherung aller Daten (03:00 Uhr) in den nicht-öffentlichen Supabase-Speicher.
- Zusätzlich Supabase-interne Datenbank-Backups; manueller Export in der App (Einstellungen → Sicherung).
- Wiederherstellungskonzept dokumentiert: `docs/security/Notfall_Wiederherstellung.md`.
- Verfügbarkeits-Endpunkt `/api/health` für externe Überwachung.

## 8. Offene Punkte (ehrlich)

| Punkt | Stand | Geplant |
|---|---|---|
| Unabhängiges Security-Audit / Penetrationstest | noch nicht durchgeführt | sobald zahlende Kunden an Bord sind |
| Hosting in der Schweiz | derzeit EU (Stockholm/Frankfurt) | Migration mit Technologiepartner |
| 24/7-Bereitschaft | nicht vorhanden | bewusst ehrlich: Wiederherstellung am nächsten Arbeitstag |
| Drittdienste-Prüfung | Push-Dienst (VAPID/web-push), sonst keine externen Datendienste aktiv | bei Swiss-Migration |

## 9. Architektur im Überblick

```
Browser (offline-fähige PWA)
   │ HTTPS/TLS
   ▼
Vercel (Next.js, Region Frankfurt)
   │
   ▼
Supabase (PostgreSQL + Auth + Storage, Region Stockholm/EU)
   ├── Row Level Security auf allen Tabellen (Mandantentrennung auf DB-Ebene)
   ├── tägliche JSON-Vollsicherung in Storage-Bucket `backups`
   └── Supabase-interne Backups
```

Technisches Detail: `docs/UEbergabe_IT_Dienstleister.md`.
