/** Rechtstexte (AGB, AVV und Datenschutzerklaerung) als einfache Markdown-Bloecke. */
export const AGB_MD = `# Allgemeine Geschäftsbedingungen (AGB) – Facility365

**Version 3.0 – gültig ab Dezember 2026**
**Betreiber: Francesco Macedonio, Guglerstrasse 31, 4512 Bellach, Schweiz – francesco.macedonio@hotmail.ch**

> Hinweis: Diese Fassung wurde technisch aktualisiert. Vor dem kommerziellen Start ist eine juristische Prüfung nach Schweizer Recht empfohlen.

## 1. Geltungsbereich

Diese AGB gelten für die Nutzung der Web-Anwendung «Facility365» («Dienst») durch Kunden («Nutzer»). Mit Registrierung oder Bestellung akzeptiert der Nutzer diese AGB. Abweichende Bedingungen des Nutzers gelten nur, wenn der Betreiber ihnen schriftlich zustimmt.

## 2. Leistungsumfang

Facility365 ist eine Software-as-a-Service zur Facility-Management-Organisation: Aufträge, Schadensmeldungen, Kontrollen, Wartungen, Rapporte, Reinigung, Pikettdienst, Rechnungen und Dokumentation. Über öffentliche Meldeformulare (QR-Code) können Mieter, Bewohner oder Dritte Schäden und Notfälle ohne eigenes Konto melden; der Nutzer ist für den Inhalt dieser Formulare und die Information der meldenden Personen verantwortlich. Der konkrete Leistungsumfang richtet sich nach dem gebuchten Paket auf der Preisseite (Starter, Property, Institution, Care, Industry, Public, Hospital, Professional sowie individuelle Enterprise-Pakete). Zusatzmodule können einzeln zugebucht werden und werden separat verrechnet.

Der Betreiber bemüht sich um einen störungsfreien Betrieb, gewährleistet jedoch keine ununterbrochene Verfügbarkeit (z. B. Wartung, Updates, Störungen der Hosting-Partner Vercel und Supabase).

## 3. Registrierung und Konto

Die Registrierung erfolgt mit E-Mail-Adresse und Passwort; die E-Mail-Adresse wird per Bestätigungsmail verifiziert. Der Nutzer ist für die Geheimhaltung seiner Zugangsdaten verantwortlich. Pro Konto (Mandant) dürfen nur Personen der im Paket definierten Organisation arbeiten. Der Nutzer ist für alle Handlungen unter seinem Konto verantwortlich.

## 4. Testphase und Vertragsbeginn

Neue Konten starten mit einer kostenlosen 30-tägigen Testphase. Nach deren Ablauf ist für die weitere Nutzung ein kostenpflichtiges Abonnement erforderlich.

## 5. Preise und Zahlung

Die Preise ergeben sich aus der aktuellen Preisseite (CHF). Solange der Betreiber nicht mehrwertsteuerpflichtig ist, wird keine Mehrwertsteuer erhoben; bei einer späteren Eintrittspflicht gelten die Preise zuzüglich der gesetzlichen Mehrwertsteuer. Das gilt für Pakete und Zusatzmodule gleichermassen. Grundlage ist der jeweilige Jahrespreis; der auf der Preisseite angezeigte Monatsbetrag ist die Umrechnung des Jahrespreises auf zwölf Monate. Zusätzlich zum Abonnement kann eine einmalige Einrichtungsgebühr anfallen, deren Höhe im Angebot ausgewiesen wird. Datenübernahme, umfangreiche Schulungen und individuelle Konfiguration sind nicht Teil der Einrichtungspauschale und werden separat offeriert. Zahlbar innert 30 Tagen per Rechnung. Bei Zahlungsverzug kann der Zugang nach Mahnung gesperrt werden.

## 6. Vertragsdauer und Kündigung

Das Abonnement verlängert sich automatisch um die gewählte Laufzeit (Monat oder Jahr), sofern es nicht 30 Tage vor Ablauf gekündigt wird. Kündigung per E-Mail an den Betreiber genügt. Nach Vertragsende stehen die Daten 90 Tage zum Export bereit und werden danach gelöscht.

## 7. Daten und Datenschutz

Der Nutzer bleibt Eigentümer seiner Daten. Der Betreiber verarbeitet Daten ausschliesslich zur Leistungserbringung gemäss Datenschutzerklärung. Der Nutzer ist verantwortlich für die Rechtmässigkeit der von ihm eingegebenen Daten (z. B. Personendaten von Mietern).

## 8. Backup und Datenverantwortung

Der Betreiber erstellt automatische Sicherungen über den Datenbankanbieter. Der Nutzer wird zusätzlich empfohlen, regelmässig eigene Exporte zu erstellen.

## 9. Haftung

Der Betreiber haftet nur für Schäden aus vorsätzlichem oder grob fahrlässigem Verhalten. Die Haftung für leichte Fahrlässigkeit, indirekte Schäden, Folgeschäden und entgangenen Gewinn ist – soweit gesetzlich zulässig – ausgeschlossen. Der Nutzer ist verpflichtet, rechtlich relevante Kontrollen (z. B. Brandschutz, SUVA) zusätzlich gemäss den geltenden Normen eigenverantwortlich zu dokumentieren; die App dient als Hilfsmittel, nicht als rechtsverbindlicher Nachweis.

## 10. Geistiges Eigentum

Alle Rechte an der Software (Code, Design, Marke) verbleiben beim Betreiber. Der Nutzer erhält ein nicht übertragbares, nicht ausschliessliches Nutzungsrecht für die Vertragsdauer.

## 11. Schlussbestimmungen

Es gilt schweizerisches Recht unter Ausschluss des UN-Kaufrechts (CISG). Gerichtsstand ist der Sitz des Betreibers. Sollten einzelne Bestimmungen unwirksam sein, bleibt der Rest gültig; die unwirksame Klausel wird durch eine gültige ersetzt, die dem wirtschaftlichen Zweck am nächsten kommt.
`;

export const DPA_MD = `# Auftragsverarbeitungsvertrag (AVV) – Facility365

**Version 3.0 – gültig ab Dezember 2026**
zwischen **Francesco Macedonio, Guglerstrasse 31, 4512 Bellach, Schweiz** («Auftragsbearbeiter») und dem Kunden von Facility365 («Verantwortliche Stelle»).

> Hinweis: Der Kunde akzeptiert diesen Vertrag mit der Nutzung der App; für grosse Kunden kann eine unterschriebene Version vereinbart werden. Juristische Prüfung vor kommerziellem Start empfohlen.

## 1. Gegenstand

Der Auftragsbearbeiter stellt die Software Facility365 zur Verfügung und bearbeitet dabei Personendaten im Auftrag der verantwortlichen Stelle (z. B. Daten zu Mietern, Bewohnern, Mitarbeitenden und Lieferanten).

## 2. Art und Zweck der Bearbeitung

- Speicherung und Bereitstellung der vom Kunden erfassten Inhalte.
- Sicherung (Backup), Fehlerbehebung und Support.
- Mitteilungen innerhalb der App (inkl. vorbereiteter Push-Mitteilungen).
- Versand von System-E-Mails (z. B. Kontobestätigung) über den Authentifizierungsdienst.
- Öffentliche Meldeformulare für Schäden und Pikett-Notfälle: Dritte (z. B. Mieter) können ohne Konto Angaben wie Name und Kontakt freiwillig übermitteln.
- Optionale Microsoft-365-Anbindung: nur wenn der Kunde sie aktiviert, liest die App E-Mails des verbundenen Postfachs zur Verknüpfung mit Aufträgen. Ohne Aktivierung findet kein Zugriff statt.

Es erfolgt keine Verwendung zu eigenen Zwecken, kein Verkauf und keine Weitergabe zu Werbezwecken.

## 3. Datenkategorien und betroffene Personen

Name und Kontaktdaten von Personen, Auftrags-/Schaden-/Rapportdaten, Fotos, Dokumente, Zähler-/Verbrauchsdaten, technische Zugriffsdaten. Betroffene Personen: Mitarbeitende und Kunden des Kunden, Mieter, Bewohner, Lieferanten.

## 4. Dauer

Vertragsdauer der App-Nutzung. Nach Vertragsende stehen die Daten 90 Tage zum Export bereit und werden danach gelöscht, sofern keine gesetzliche Pflicht besteht.

## 5. Technische und organisatorische Massnahmen (TOMs)

- Verschlüsselte Übertragung (HTTPS/TLS).
- Datentrennung zwischen den Betrieben auf Datenbankebene (Row Level Security je Mandant).
- Rollenbasierte Zugriffsrechte; Zugang nur für befugte Nutzer.
- E-Mail-Verifikation bei der Registrierung.
- Automatische Backups des Datenbankanbieters.
- Updates und Sicherheits-Patches des Systems.
- Vertraulichkeitsverpflichtung des Betreibers.
- Grundsatz des minimalen Einblicks: Der Auftragsbearbeiter schaut nicht in Kundeninhalte. Ein Zugriff auf Inhalte eines Mandanten erfolgt nur, wenn der Kunde ihn ausdrücklich für eine Support-Anfrage freigibt oder es zur Abwehr eines akuten Sicherheitsvorfalls zwingend nötig ist.

## 6. Unterauftragsbearbeiter

Die verantwortliche Stelle stimmt dem Einsatz folgender Unterauftragsbearbeiter zu:

- **Vercel Inc.** (USA) – Auslieferung der Web-Anwendung ueber das globale Edge-Netzwerk des Anbieters.
- **Supabase Inc.** (USA) – Datenbank und Authentifizierung; das Facility365-Projekt liegt in der Region **Schweden (Stockholm, EU)**.
- **E-Mail-Versand:** aktuell der eingebaute E-Mail-Dienst von Supabase. Ein eigener SMTP-Anbieter ist noch nicht eingerichtet und wird vor Einsatz nachträglich mitgeteilt.

Neue Unterauftragsbearbeiter werden den Kunden vorab mitgeteilt; Widerspruch innert 14 Tagen möglich.

## 7. Rechte und Pflichten der verantwortlichen Stelle

- Sicherstellen, dass die eingegebenen Personendaten rechtmässig erhoben wurden (z. B. Information der Mieter).
- Meldung von Datenschutzverletzungen an den Auftragsbearbeiter, damit die Meldung an Betroffene/EDÖB koordiniert werden kann.
- Der Auftragsbearbeiter unterstützt bei Auskunfts- und Löschbegehren, soweit zumutbar.

## 8. Kontrolle

Die verantwortliche Stelle kann Einhaltung der Massnahmen verlangen (Berichte, Nachweise); Vor-Ort-Prüfungen nach Absprache in zumutbarem Rahmen.

## 9. Haftung

Es gilt die Haftungsregelung der AGB. Der Auftragsbearbeiter haftet nicht für Rechtsverletzungen durch vom Kunden rechtswidrig eingegebene Daten.

## 10. Schlussbestimmung

Schweizerisches Recht; Gerichtsstand wie in den AGB.
`;

export const PRIVACY_MD = `# Datenschutzerklärung – Facility365

**Version 3.0 – gültig ab Dezember 2026**
**Verantwortliche Stelle: Francesco Macedonio, Guglerstrasse 31, 4512 Bellach, Schweiz – francesco.macedonio@hotmail.ch**

> Hinweis: Nach dem Schweizer Datenschutzgesetz (nDSG / revDSG). Technisch aktualisierte Fassung – juristische Prüfung empfohlen.

## 1. Grundsätze

Wir bearbeiten Personendaten ausschliesslich im Rahmen des Schweizer Datenschutzgesetzes (nDSG) und nur, soweit es für den Betrieb von Facility365 erforderlich ist.

## 2. Welche Daten wir bearbeiten

- **Kontodaten:** Name, E-Mail, Rolle, Passwort-Hash, Spracheinstellung.
- **Betriebsdaten:** alle Inhalte, die Sie in der App erfassen (Aufträge, Schäden, Rapporte, Fotos, Dokumente, Personenbezüge zu Mietern, Kunden und Mitarbeitenden).
- **Technische Daten:** Gerätetyp, Browser, IP-Adresse, Zugriffszeiten.
- **Lokale Speicherung:** Für den Offline-Betrieb werden Änderungen vorübergehend im Browser-Speicher (localStorage) Ihres Geräts gehalten, bis sie mit dem Server synchronisiert sind.
- **Push-Mitteilungen:** Browser-Abo-Kennung (Funktion vorbereitet, nur falls aktiviert).
- **Öffentliche Meldungen ohne Konto:** Wenn Mieter, Bewohner oder Besucher über ein QR-Meldeformular einen Schaden oder Notfall melden, werden die dort freiwillig angegebenen Daten (z. B. Name, Telefon oder E-Mail, Foto) gespeichert. Rechtsgrundlage ist das berechtigte Interesse an der Schadenbehebung.
- **Microsoft 365 (optional):** Nur wenn Sie die Anbindung selbst aktivieren, liest die App E-Mails des von Ihnen verbundenen Postfachs, um sie mit Aufträgen zu verknüpfen. Sie können die Verbindung jederzeit trennen.

## 3. Zweck

Daten werden nur verwendet, um den Dienst bereitzustellen: Speicherung und Anzeige Ihrer Inhalte, Mitteilungen, Sicherungen, Fehlerbehebung und Weiterentwicklung. Es gibt **keine Weitergabe an Dritte zu Werbezwecken und kein Profiling**. Der Betreiber schaut nicht in Ihre Inhalte: Ein Einblick in Kundendaten erfolgt nur, wenn Sie ihn für eine Support-Anfrage ausdrücklich freigeben. Erklärvideos und Hilfeinhalte werden von unserer eigenen Installation ausgeliefert – ohne externe Videodienste und ohne Tracking.

## 4. Hosting und Auftragsbearbeiter

- **Web-Anwendung:** Vercel Inc. (USA) – Auslieferung der App ueber das globale Edge-Netzwerk des Anbieters.
- **Datenbank, Authentifizierung und Backups:** Supabase Inc. (USA); das Facility365-Projekt liegt in der Region **Schweden (Stockholm, EU)**.
- **E-Mail:** Der Versand von System-E-Mails (z. B. Kontobestätigung) erfolgt derzeit über den E-Mail-Dienst von Supabase; ein eigener SMTP-Anbieter ist noch nicht eingerichtet.

Es gelten die Datenschutzbestimmungen der jeweiligen Auftragsbearbeiter. Eine ausschliessliche Speicherung sämtlicher Daten in der Schweiz ist zum jetzigen Zeitpunkt **nicht** gegeben; Übermittlungen ins Ausland erfolgen nur zu Anbietern mit angemessenem Schutzniveau.

## 5. Speicherdauer

Ihre Inhalte bleiben für die Vertragsdauer gespeichert. Nach Kündigung stehen die Daten 90 Tage zum Export bereit und werden danach gelöscht, sofern keine gesetzliche Aufbewahrungspflicht besteht.

## 6. Ihre Rechte

Sie haben Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Bearbeitung sowie Datenübertragbarkeit. Wenden Sie sich dafür an francesco.macedonio@hotmail.ch. Beschwerderecht beim EDÖB (Eidgenössischer Datenschutz- und Öffentlichkeitsbeauftragter).

## 7. Sicherheit

Wir schützen Daten mit verschlüsselter Übertragung (HTTPS), Datentrennung zwischen Betrieben auf Datenbankebene, rollenbasierter Rechteverwaltung, E-Mail-Verifikation und regelmässigen Backups. Sie sind für Ihre eigenen Geräte und Zugangsdaten verantwortlich.

## 8. Cookies und lokale Speicherung

Facility365 verwendet technisch notwendige Cookies und lokalen Speicher (z. B. Sitzungsdaten, Offline-Warteschlange, Einstellungen). Es gibt keine Marketing- oder Tracking-Cookies.

## 9. Änderungen

Wir können diese Erklärung anpassen; die jeweils aktuelle Version ist in der App unter «Rechtliches» abrufbar.
`;

export const LEGAL_NOTE = {
  fr: '> Version traduite à titre informatif. Seule la version allemande fait foi.',
  it: '> Versione tradotta a scopo informativo. Fa fede unicamente la versione tedesca.',
  en: '> Translation provided for information only. The German version is legally binding.',
};

export const AGB_MD_FR = `# Conditions générales (CG) – Facility365

**Version 3.0 – en vigueur depuis décembre 2026**
**Exploitant : Francesco Macedonio, Guglerstrasse 31, 4512 Bellach, Suisse – francesco.macedonio@hotmail.ch**

## 1. Champ d'application

Ces CG régissent l'utilisation de l'application web « Facility365 » (« service ») par les clients (« utilisateurs »). Par l'enregistrement ou la commande, l'utilisateur accepte ces CG. Des conditions divergentes ne s'appliquent que si l'exploitant les accepte par écrit.

## 2. Étendue des prestations

Facility365 est un logiciel-service (SaaS) d'organisation du facility management : mandats, signalements de dommages, contrôles, maintenances, rapports, nettoyage, service de piquet, facturation et documentation. Des formulaires publics (code QR) permettent aux locataires, résidents ou tiers de signaler dommages et urgences sans compte ; l'utilisateur est responsable du contenu de ces formulaires et de l'information des personnes qui signalent. L'étendue concrète dépend du forfait choisi sur la page des prix (Starter, Property, Institution, Care, Industry, Public, Hospital, Professional ainsi que des forfaits Enterprise individuels). Les modules complémentaires peuvent être ajoutés individuellement et sont facturés séparément.

L'exploitant s'efforce d'assurer un fonctionnement sans perturbation, sans toutefois garantir une disponibilité ininterrompue (p. ex. maintenance, mises à jour, pannes des partenaires d'hébergement Vercel et Supabase).

## 3. Enregistrement et compte

L'enregistrement se fait avec une adresse e-mail et un mot de passe ; l'adresse e-mail est vérifiée par un message de confirmation. L'utilisateur est responsable de la confidentialité de ses identifiants. Seules les personnes de l'organisation définie dans le forfait peuvent travailler sur un compte. L'utilisateur répond de toutes les actions effectuées sous son compte.

## 4. Période d'essai et début du contrat

Les nouveaux comptes démarrent avec une période d'essai gratuite de 30 jours. Au-delà, un abonnement payant est nécessaire.

## 5. Prix et paiement

Les prix figurent sur la page des prix en vigueur (CHF). Tant que l'exploitant n'est pas assujetti à la TVA, aucune TVA n'est perçue ; en cas d'assujettissement ultérieur, les prix s'entendent plus la TVA légale. Cela vaut pour les forfaits comme pour les modules complémentaires. La base est le prix annuel ; le montant mensuel affiché est la conversion du prix annuel sur douze mois. Une taxe unique de mise en service peut s'ajouter, dont le montant figure dans l'offre. La reprise de données, les formations approfondies et la configuration individuelle ne font pas partie de la mise en service et sont facturées séparément. Payable sous 30 jours sur facture. En cas de retard de paiement, l'accès peut être bloqué après rappel.

## 6. Durée et résiliation

L'abonnement se renouvelle automatiquement pour la durée choisie (mois ou année), sauf résiliation 30 jours avant l'échéance. Une résiliation par e-mail à l'exploitant suffit. Après la fin du contrat, les données restent exportables pendant 90 jours puis sont supprimées.

## 7. Données et protection des données

L'utilisateur reste propriétaire de ses données. L'exploitant traite les données uniquement pour la fourniture du service, conformément à la déclaration de protection des données. L'utilisateur est responsable de la licéité des données qu'il saisit (p. ex. données personnelles de locataires).

## 8. Sauvegarde et responsabilité des données

L'exploitant crée des sauvegardes automatiques via le fournisseur de base de données. Il est en outre recommandé à l'utilisateur d'effectuer régulièrement ses propres exports.

## 9. Responsabilité

L'exploitant ne répond que des dommages causés intentionnellement ou par négligence grave. La responsabilité pour négligence légère, dommages indirects, dommages consécutifs et manque à gagner est exclue dans la mesure permise par la loi. L'utilisateur est tenu de documenter en plus les contrôles juridiquement pertinents (p. ex. protection incendie, SUVA) selon les normes en vigueur ; l'application sert d'auxiliaire et non de preuve juridiquement contraignante.

## 10. Propriété intellectuelle

Tous les droits sur le logiciel (code, design, marque) restent à l'exploitant. L'utilisateur reçoit un droit d'utilisation non transférable et non exclusif pour la durée du contrat.

## 11. Dispositions finales

Le droit suisse s'applique, à l'exclusion de la CVIM. Le for est au siège de l'exploitant. Si certaines dispositions étaient invalides, le reste demeure valable ; la clause invalide est remplacée par une clause valable se rapprochant au plus près du but économique.
`;

export const DPA_MD_FR = `# Contrat de traitement des données (CTD) – Facility365

**Version 3.0 – en vigueur depuis décembre 2026**
entre **Francesco Macedonio, Guglerstrasse 31, 4512 Bellach, Suisse** (« sous-traitant ») et le client de Facility365 (« responsable du traitement »).

## 1. Objet

Le sous-traitant met à disposition le logiciel Facility365 et traite des données personnelles pour le compte du responsable (p. ex. données de locataires, résidents, collaborateurs et fournisseurs).

## 2. Nature et finalité du traitement

- Stockage et mise à disposition des contenus saisis par le client.
- Sauvegarde, correction d'erreurs et support.
- Messages au sein de l'application (y compris notifications push préparées).
- Envoi d'e-mails système (p. ex. confirmation de compte) via le service d'authentification.
- Formulaires publics de signalement : des tiers (p. ex. locataires) peuvent transmettre volontairement des indications comme nom et contact sans compte.
- Connexion Microsoft 365 optionnelle : uniquement si le client l'active, l'application lit les e-mails de la boîte connectée pour les lier aux mandats. Sans activation, aucun accès n'a lieu.

Aucune utilisation à des fins propres, aucune vente et aucune transmission à des fins publicitaires.

## 3. Catégories de données et personnes concernées

Nom et coordonnées des personnes, données de mandats/dommages/rapports, photos, documents, données de compteurs/consommation, données techniques d'accès. Personnes concernées : collaborateurs et clients du client, locataires, résidents, fournisseurs.

## 4. Durée

Durée du contrat d'utilisation. Après la fin du contrat, les données restent exportables pendant 90 jours puis sont supprimées, sauf obligation légale.

## 5. Mesures techniques et organisationnelles (MTO)

- Transmission chiffrée (HTTPS/TLS).
- Séparation des données entre organisations au niveau de la base de données (Row Level Security par mandant).
- Droits d'accès selon les rôles ; accès réservé aux utilisateurs autorisés.
- Vérification de l'e-mail lors de l'enregistrement.
- Sauvegardes automatiques du fournisseur de base de données.
- Mises à jour et correctifs de sécurité du système.
- Engagement de confidentialité de l'exploitant.
- Principe du regard minimal : le sous-traitant ne consulte pas les contenus des clients. Un accès aux contenus d'un mandant n'a lieu que si le client l'autorise expressément pour une demande de support ou si c'est indispensable pour parer un incident de sécurité aigu.

## 6. Sous-traitants ultérieurs

Le responsable accepte le recours aux sous-traitants suivants :

- **Vercel Inc.** (USA) – diffusion de l'application web via le réseau mondial du fournisseur.
- **Supabase Inc.** (USA) – base de données et authentification ; le projet Facility365 se trouve dans la région **Suède (Stockholm, UE)**.
- **Envoi d'e-mails :** actuellement le service e-mail intégré de Supabase. Un fournisseur SMTP propre n'est pas encore configuré et sera communiqué avant usage.

Les nouveaux sous-traitants sont annoncés au préalable ; opposition possible sous 14 jours.

## 7. Droits et devoirs du responsable

- Garantir que les données personnelles saisies ont été collectées licitement (p. ex. information des locataires).
- Signaler les violations de données au sous-traitant afin de coordonner la notification aux personnes concernées / au PFPDT.
- Le sous-traitant assiste dans les demandes d'accès et de suppression, dans la mesure du raisonnable.

## 8. Contrôle

Le responsable peut exiger la preuve du respect des mesures (rapports, attestations) ; audits sur site après entente, dans un cadre raisonnable.

## 9. Responsabilité

La règle de responsabilité des CG s'applique. Le sous-traitant ne répond pas des violations causées par des données saisies illicitement par le client.

## 10. Disposition finale

Droit suisse ; for comme dans les CG.
`;

export const PRIVACY_MD_FR = `# Déclaration de protection des données – Facility365

**Version 3.0 – en vigueur depuis décembre 2026**
**Responsable : Francesco Macedonio, Guglerstrasse 31, 4512 Bellach, Suisse – francesco.macedonio@hotmail.ch**

## 1. Principes

Nous traitons les données personnelles uniquement dans le cadre de la loi suisse sur la protection des données (nLPD) et seulement dans la mesure nécessaire au fonctionnement de Facility365.

## 2. Quelles données nous traitons

- **Données de compte :** nom, e-mail, rôle, hash du mot de passe, langue.
- **Données d'exploitation :** tous les contenus que vous saisissez dans l'application (mandats, dommages, rapports, photos, documents, références à des locataires, clients et collaborateurs).
- **Données techniques :** type d'appareil, navigateur, adresse IP, heures d'accès.
- **Stockage local :** pour le mode hors ligne, les modifications sont temporairement conservées dans le stockage du navigateur (localStorage) jusqu'à leur synchronisation.
- **Notifications push :** identifiant d'abonnement du navigateur (fonction préparée, seulement si activée).
- **Signalements publics sans compte :** lorsque des locataires, résidents ou visiteurs signalent un dommage ou une urgence via un formulaire QR, les données volontairement indiquées (p. ex. nom, téléphone ou e-mail, photo) sont enregistrées. La base juridique est l'intérêt légitime à la résolution du dommage.
- **Microsoft 365 (optionnel) :** uniquement si vous activez vous-même la connexion, l'application lit les e-mails de la boîte connectée pour les lier aux mandats. Vous pouvez rompre la connexion à tout moment.

## 3. Finalité

Les données ne servent qu'à fournir le service : stockage et affichage de vos contenus, messages, sauvegardes, correction d'erreurs et développement. Il n'y a **aucune transmission à des tiers à des fins publicitaires et aucun profilage**. L'exploitant ne consulte pas vos contenus : un accès aux données clients n'a lieu que si vous l'autorisez expressément pour une demande de support. Les vidéos explicatives et les contenus d'aide sont fournis par notre propre installation – sans services vidéo externes et sans suivi.

## 4. Hébergement et sous-traitants

- **Application web :** Vercel Inc. (USA) – diffusion de l'application via le réseau mondial du fournisseur.
- **Base de données, authentification et sauvegardes :** Supabase Inc. (USA) ; le projet Facility365 se trouve dans la région **Suède (Stockholm, UE)**.
- **E-mail :** l'envoi des e-mails système (p. ex. confirmation de compte) passe actuellement par le service e-mail de Supabase ; un fournisseur SMTP propre n'est pas encore configuré.

Les règles de protection des données des sous-traitants respectifs s'appliquent. Un stockage exclusif de toutes les données en Suisse n'est **pas** donné actuellement ; les transmissions à l'étranger ne se font que vers des fournisseurs offrant un niveau de protection adéquat.

## 5. Durée de conservation

Vos contenus restent stockés pendant la durée du contrat. Après résiliation, les données restent exportables pendant 90 jours puis sont supprimées, sauf obligation légale de conservation.

## 6. Vos droits

Vous disposez des droits d'accès, de rectification, de suppression, de limitation du traitement et de portabilité. Adressez-vous à francesco.macedonio@hotmail.ch. Droit de recours auprès du PFPDT (Préposé fédéral à la protection des données et à la transparence).

## 7. Sécurité

Nous protégeons les données par transmission chiffrée (HTTPS), séparation des données entre organisations au niveau de la base de données, gestion des droits selon les rôles, vérification de l'e-mail et sauvegardes régulières. Vous êtes responsable de vos propres appareils et identifiants.

## 8. Cookies et stockage local

Facility365 utilise des cookies techniquement nécessaires et le stockage local (p. ex. données de session, file d'attente hors ligne, paramètres). Il n'y a pas de cookies marketing ou de suivi.

## 9. Modifications

Nous pouvons adapter cette déclaration ; la version en vigueur est consultable dans l'application sous « Mentions légales ».
`;

export const AGB_MD_IT = `# Condizioni generali (CG) – Facility365

**Versione 3.0 – in vigore da dicembre 2026**
**Gestore: Francesco Macedonio, Guglerstrasse 31, 4512 Bellach, Svizzera – francesco.macedonio@hotmail.ch**

## 1. Ambito di applicazione

Le presenti CG disciplinano l'uso dell'applicazione web «Facility365» («servizio») da parte dei clienti («utenti»). Con la registrazione o l'ordinazione l'utente accetta le presenti CG. Condizioni divergenti valgono solo se accettate per iscritto dal gestore.

## 2. Prestazioni

Facility365 è un software-as-a-service per l'organizzazione del facility management: incarichi, segnalazioni di danni, controlli, manutenzioni, rapporti, pulizia, servizio di picchetto, fatturazione e documentazione. Tramite moduli pubblici (codice QR) inquilini, residenti o terzi possono segnalare danni ed emergenze senza account; l'utente è responsabile del contenuto di questi moduli e dell'informazione delle persone segnalanti. L'entità concreta dipende dal pacchetto scelto nella pagina dei prezzi (Starter, Property, Institution, Care, Industry, Public, Hospital, Professional e pacchetti Enterprise individuali). I moduli supplementari possono essere aggiunti singolarmente e sono fatturati separatamente.

Il gestore si impegna per un funzionamento senza interruzioni, ma non garantisce una disponibilità ininterrotta (p. es. manutenzione, aggiornamenti, guasti dei partner di hosting Vercel e Supabase).

## 3. Registrazione e account

La registrazione avviene con indirizzo e-mail e password; l'indirizzo e-mail viene verificato tramite messaggio di conferma. L'utente è responsabile della riservatezza delle proprie credenziali. Su un account possono lavorare solo le persone dell'organizzazione definita nel pacchetto. L'utente risponde di tutte le azioni effettuate con il suo account.

## 4. Periodo di prova e inizio del contratto

I nuovi account iniziano con un periodo di prova gratuito di 30 giorni. Successivamente è necessario un abbonamento a pagamento.

## 5. Prezzi e pagamento

I prezzi risultano dalla pagina dei prezzi in vigore (CHF). Finché il gestore non è soggetto all'IVA, non viene riscossa alcuna IVA; in caso di assoggettamento successivo, i prezzi si intendono più l'IVA legale. Ciò vale per i pacchetti come per i moduli supplementari. La base è il prezzo annuale; l'importo mensile indicato è la conversione del prezzo annuale su dodici mesi. Può essere applicata una tassa unica di configurazione, il cui importo è indicato nell'offerta. Ripresa di dati, formazioni approfondite e configurazioni individuali non fanno parte della configurazione e sono offerte separatamente. Pagabile entro 30 giorni su fattura. In caso di ritardo di pagamento, l'accesso può essere bloccato dopo sollecito.

## 6. Durata e disdetta

L'abbonamento si rinnova automaticamente per la durata scelta (mese o anno), salvo disdetta 30 giorni prima della scadenza. È sufficiente una disdetta via e-mail al gestore. Dopo la fine del contratto, i dati restano esportabili per 90 giorni e vengono poi eliminati.

## 7. Dati e protezione dei dati

L'utente resta proprietario dei suoi dati. Il gestore tratta i dati unicamente per l'erogazione del servizio secondo l'informativa sulla privacy. L'utente è responsabile della liceità dei dati inseriti (p. es. dati personali di inquilini).

## 8. Backup e responsabilità dei dati

Il gestore crea backup automatici tramite il fornitore della banca dati. Si raccomanda inoltre all'utente di effettuare regolarmente le proprie esportazioni.

## 9. Responsabilità

Il gestore risponde solo per danni causati intenzionalmente o per negligenza grave. La responsabilità per negligenza lieve, danni indiretti, danni consequenziali e lucro cessante è esclusa nella misura consentita dalla legge. L'utente è tenuto a documentare in aggiunta i controlli legalmente rilevanti (p. es. protezione antincendio, SUVA) secondo le norme vigenti; l'app serve come ausilio, non come prova legalmente vincolante.

## 10. Proprietà intellettuale

Tutti i diritti sul software (codice, design, marchio) restano al gestore. L'utente riceve un diritto d'uso non trasferibile e non esclusivo per la durata del contratto.

## 11. Disposizioni finali

Si applica il diritto svizzero con esclusione della CISG. Il foro è la sede del gestore. Se singole disposizioni fossero inefficaci, il resto resta valido; la clausola inefficace è sostituita da una valida che si avvicina maggiormente allo scopo economico.
`;

export const DPA_MD_IT = `# Contratto di trattamento dei dati (CTD) – Facility365

**Versione 3.0 – in vigore da dicembre 2026**
tra **Francesco Macedonio, Guglerstrasse 31, 4512 Bellach, Svizzera** («incaricato del trattamento») e il cliente di Facility365 («titolare del trattamento»).

## 1. Oggetto

L'incaricato mette a disposizione il software Facility365 e tratta dati personali per conto del titolare (p. es. dati di inquilini, residenti, collaboratori e fornitori).

## 2. Natura e finalità del trattamento

- Memorizzazione e messa a disposizione dei contenuti inseriti dal cliente.
- Backup, correzione di errori e supporto.
- Messaggi all'interno dell'app (incluse notifiche push predisposte).
- Invio di e-mail di sistema (p. es. conferma dell'account) tramite il servizio di autenticazione.
- Moduli pubblici di segnalazione: terzi (p. es. inquilini) possono trasmettere volontariamente dati come nome e contatto senza account.
- Collegamento Microsoft 365 opzionale: solo se il cliente lo attiva, l'app legge le e-mail della casella collegata per collegarle agli incarichi. Senza attivazione non avviene alcun accesso.

Nessun uso per scopi propri, nessuna vendita e nessuna trasmissione per scopi pubblicitari.

## 3. Categorie di dati e persone interessate

Nome e dati di contatto delle persone, dati di incarichi/danni/rapporti, foto, documenti, dati di contatori/consumi, dati tecnici di accesso. Persone interessate: collaboratori e clienti del cliente, inquilini, residenti, fornitori.

## 4. Durata

Durata del contratto d'uso. Dopo la fine del contratto, i dati restano esportabili per 90 giorni e vengono poi eliminati, salvo obbligo legale.

## 5. Misure tecniche e organizzative (MTO)

- Trasmissione cifrata (HTTPS/TLS).
- Separazione dei dati tra le organizzazioni a livello di banca dati (Row Level Security per tenant).
- Diritti di accesso basati sui ruoli; accesso solo per utenti autorizzati.
- Verifica dell'e-mail alla registrazione.
- Backup automatici del fornitore della banca dati.
- Aggiornamenti e patch di sicurezza del sistema.
- Impegno di riservatezza del gestore.
- Principio della visione minima: l'incaricato non consulta i contenuti dei clienti. Un accesso ai contenuti di un tenant avviene solo se il cliente lo autorizza espressamente per una richiesta di supporto o se è indispensabile per respingere un incidente di sicurezza acuto.

## 6. Subincaricati

Il titolare accetta l'impiego dei seguenti subincaricati:

- **Vercel Inc.** (USA) – distribuzione dell'applicazione web tramite la rete globale del fornitore.
- **Supabase Inc.** (USA) – banca dati e autenticazione; il progetto Facility365 si trova nella regione **Svezia (Stoccolma, UE)**.
- **Invio di e-mail:** attualmente il servizio e-mail integrato di Supabase. Un provider SMTP proprio non è ancora configurato e sarà comunicato prima dell'uso.

I nuovi subincaricati vengono comunicati in anticipo; opposizione possibile entro 14 giorni.

## 7. Diritti e doveri del titolare

- Garantire che i dati personali inseriti siano stati raccolti lecitamente (p. es. informazione degli inquilini).
- Segnalare le violazioni dei dati all'incaricato per coordinare la notifica alle persone interessate / all'IFPDT.
- L'incaricato assiste nelle richieste di accesso e cancellazione, nella misura ragionevole.

## 8. Controllo

Il titolare può esigere la prova del rispetto delle misure (rapporti, attestazioni); verifiche in loco previo accordo, in misura ragionevole.

## 9. Responsabilità

Vale la regola di responsabilità delle CG. L'incaricato non risponde di violazioni causate da dati inseriti illecitamente dal cliente.

## 10. Disposizione finale

Diritto svizzero; foro come nelle CG.
`;

export const PRIVACY_MD_IT = `# Informativa sulla privacy – Facility365

**Versione 3.0 – in vigore da dicembre 2026**
**Titolare: Francesco Macedonio, Guglerstrasse 31, 4512 Bellach, Svizzera – francesco.macedonio@hotmail.ch**

## 1. Principi

Trattiamo i dati personali unicamente nel quadro della legge svizzera sulla protezione dei dati (nLPD) e solo nella misura necessaria al funzionamento di Facility365.

## 2. Quali dati trattiamo

- **Dati dell'account:** nome, e-mail, ruolo, hash della password, lingua.
- **Dati operativi:** tutti i contenuti che inserite nell'app (incarichi, danni, rapporti, foto, documenti, riferimenti a inquilini, clienti e collaboratori).
- **Dati tecnici:** tipo di dispositivo, browser, indirizzo IP, orari di accesso.
- **Memorizzazione locale:** per il funzionamento offline, le modifiche sono conservate temporaneamente nella memoria del browser (localStorage) fino alla sincronizzazione.
- **Notifiche push:** identificativo di abbonamento del browser (funzione predisposta, solo se attivata).
- **Segnalazioni pubbliche senza account:** quando inquilini, residenti o visitatori segnalano un danno o un'emergenza tramite un modulo QR, i dati volontariamente indicati (p. es. nome, telefono o e-mail, foto) vengono salvati. La base giuridica è il legittimo interesse alla risoluzione del danno.
- **Microsoft 365 (opzionale):** solo se attivate voi stessi il collegamento, l'app legge le e-mail della casella collegata per collegarle agli incarichi. Potete interrompere il collegamento in qualsiasi momento.

## 3. Finalità

I dati servono solo a fornire il servizio: memorizzazione e visualizzazione dei vostri contenuti, messaggi, backup, correzione di errori e sviluppo. Non vi è **nessuna trasmissione a terzi per scopi pubblicitari e nessuna profilazione**. Il gestore non consulta i vostri contenuti: un accesso ai dati dei clienti avviene solo se lo autorizzate espressamente per una richiesta di supporto. I video esplicativi e i contenuti di aiuto sono forniti dalla nostra installazione – senza servizi video esterni e senza tracciamento.

## 4. Hosting e incaricati

- **Applicazione web:** Vercel Inc. (USA) – distribuzione dell'app tramite la rete globale del fornitore.
- **Banca dati, autenticazione e backup:** Supabase Inc. (USA); il progetto Facility365 si trova nella regione **Svezia (Stoccolma, UE)**.
- **E-mail:** l'invio delle e-mail di sistema (p. es. conferma dell'account) avviene attualmente tramite il servizio e-mail di Supabase; un provider SMTP proprio non è ancora configurato.

Valgono le norme sulla privacy dei rispettivi incaricati. Una memorizzazione esclusiva di tutti i dati in Svizzera attualmente **non** è data; le trasmissioni all'estero avvengono solo verso fornitori con un livello di protezione adeguato.

## 5. Durata di conservazione

I vostri contenuti restano memorizzati per la durata del contratto. Dopo la disdetta, i dati restano esportabili per 90 giorni e vengono poi eliminati, salvo obbligo legale di conservazione.

## 6. I vostri diritti

Avete diritto di accesso, rettifica, cancellazione, limitazione del trattamento e portabilità. Rivolgetevi a francesco.macedonio@hotmail.ch. Diritto di ricorso all'IFPDT (Incaricato federale della protezione dei dati e della trasparenza).

## 7. Sicurezza

Proteggiamo i dati con trasmissione cifrata (HTTPS), separazione dei dati tra le organizzazioni a livello di banca dati, gestione dei diritti basata sui ruoli, verifica dell'e-mail e backup regolari. Siete responsabili dei vostri dispositivi e delle vostre credenziali.

## 8. Cookie e memorizzazione locale

Facility365 utilizza cookie tecnicamente necessari e memoria locale (p. es. dati di sessione, coda offline, impostazioni). Non vi sono cookie di marketing o di tracciamento.

## 9. Modifiche

Possiamo adattare questa informativa; la versione in vigore è consultabile nell'app alla voce «Note legali».
`;

export const AGB_MD_EN = `# General Terms and Conditions (GTC) – Facility365

**Version 3.0 – effective December 2026**
**Operator: Francesco Macedonio, Guglerstrasse 31, 4512 Bellach, Switzerland – francesco.macedonio@hotmail.ch**

## 1. Scope

These GTC govern the use of the web application "Facility365" ("service") by customers ("users"). By registering or ordering, the user accepts these GTC. Deviating terms only apply if the operator accepts them in writing.

## 2. Scope of services

Facility365 is a software-as-a-service for facility management organisation: orders, damage reports, inspections, maintenances, reports, cleaning, on-call duty, invoicing and documentation. Via public report forms (QR code), tenants, residents or third parties can report damages and emergencies without an account; the user is responsible for the content of these forms and for informing the reporting persons. The concrete scope depends on the package booked on the pricing page (Starter, Property, Institution, Care, Industry, Public, Hospital, Professional as well as individual Enterprise packages). Add-on modules can be booked individually and are billed separately.

The operator endeavours to ensure trouble-free operation but does not guarantee uninterrupted availability (e.g. maintenance, updates, outages of the hosting partners Vercel and Supabase).

## 3. Registration and account

Registration takes place with an e-mail address and password; the e-mail address is verified by a confirmation message. The user is responsible for keeping their credentials secret. Only persons of the organisation defined in the package may work on one account. The user is responsible for all actions under their account.

## 4. Trial period and start of contract

New accounts start with a free 30-day trial period. After that, a paid subscription is required for continued use.

## 5. Prices and payment

Prices are based on the current pricing page (CHF). As long as the operator is not subject to VAT, no VAT is charged; if VAT liability arises later, prices are plus the statutory VAT. This applies to packages and add-on modules alike. The basis is the annual price; the monthly amount shown on the pricing page is the conversion of the annual price over twelve months. A one-time setup fee may apply, the amount of which is stated in the offer. Data migration, extensive training and individual configuration are not part of the setup fee and are quoted separately. Payable within 30 days by invoice. In case of late payment, access may be blocked after a reminder.

## 6. Duration and termination

The subscription renews automatically for the chosen term (month or year) unless cancelled 30 days before expiry. Cancellation by e-mail to the operator is sufficient. After the end of the contract, the data remains available for export for 90 days and is then deleted.

## 7. Data and data protection

The user remains the owner of their data. The operator processes data exclusively for the provision of the service in accordance with the privacy policy. The user is responsible for the lawfulness of the data they enter (e.g. personal data of tenants).

## 8. Backup and data responsibility

The operator creates automatic backups via the database provider. The user is additionally advised to create regular exports of their own.

## 9. Liability

The operator is only liable for damage caused intentionally or by gross negligence. Liability for slight negligence, indirect damage, consequential damage and loss of profit is excluded to the extent permitted by law. The user is obliged to additionally document legally relevant inspections (e.g. fire protection, SUVA) according to the applicable standards; the app serves as an aid, not as legally binding evidence.

## 10. Intellectual property

All rights to the software (code, design, brand) remain with the operator. The user receives a non-transferable, non-exclusive right of use for the duration of the contract.

## 11. Final provisions

Swiss law applies, excluding the CISG. The place of jurisdiction is the operator's registered office. Should individual provisions be invalid, the remainder stays valid; the invalid clause is replaced by a valid one that comes closest to the economic purpose.
`;

export const DPA_MD_EN = `# Data Processing Agreement (DPA) – Facility365

**Version 3.0 – effective December 2026**
between **Francesco Macedonio, Guglerstrasse 31, 4512 Bellach, Switzerland** ("processor") and the customer of Facility365 ("controller").

## 1. Subject

The processor provides the Facility365 software and processes personal data on behalf of the controller (e.g. data of tenants, residents, employees and suppliers).

## 2. Nature and purpose of processing

- Storage and provision of the content entered by the customer.
- Backup, troubleshooting and support.
- Messages within the app (including prepared push notifications).
- Sending system e-mails (e.g. account confirmation) via the authentication service.
- Public report forms: third parties (e.g. tenants) can voluntarily submit information such as name and contact without an account.
- Optional Microsoft 365 connection: only if the customer activates it does the app read e-mails of the connected mailbox to link them to orders. Without activation, no access takes place.

No use for own purposes, no sale and no disclosure for advertising purposes.

## 3. Data categories and data subjects

Names and contact details of persons, order/damage/report data, photos, documents, meter/consumption data, technical access data. Data subjects: employees and customers of the customer, tenants, residents, suppliers.

## 4. Duration

Duration of the app usage contract. After the end of the contract, the data remains available for export for 90 days and is then deleted unless a legal obligation exists.

## 5. Technical and organisational measures (TOMs)

- Encrypted transmission (HTTPS/TLS).
- Data separation between organisations at database level (Row Level Security per tenant).
- Role-based access rights; access only for authorised users.
- E-mail verification at registration.
- Automatic backups of the database provider.
- System updates and security patches.
- Confidentiality obligation of the operator.
- Principle of minimal inspection: the processor does not look into customer content. Access to a tenant's content only occurs if the customer expressly authorises it for a support request or if it is strictly necessary to fend off an acute security incident.

## 6. Sub-processors

The controller agrees to the use of the following sub-processors:

- **Vercel Inc.** (USA) – delivery of the web application via the provider's global network.
- **Supabase Inc.** (USA) – database and authentication; the Facility365 project is located in the region **Sweden (Stockholm, EU)**.
- **E-mail sending:** currently the built-in e-mail service of Supabase. A dedicated SMTP provider is not yet configured and will be communicated before use.

New sub-processors are communicated in advance; objection within 14 days is possible.

## 7. Rights and duties of the controller

- Ensuring that the entered personal data was collected lawfully (e.g. informing tenants).
- Reporting data protection violations to the processor so that notification to data subjects/the FDPIC can be coordinated.
- The processor assists with access and deletion requests to a reasonable extent.

## 8. Control

The controller may demand evidence of compliance with the measures (reports, certificates); on-site audits by arrangement within reasonable limits.

## 9. Liability

The liability rule of the GTC applies. The processor is not liable for violations caused by data unlawfully entered by the customer.

## 10. Final provision

Swiss law; place of jurisdiction as in the GTC.
`;

export const PRIVACY_MD_EN = `# Privacy Policy – Facility365

**Version 3.0 – effective December 2026**
**Controller: Francesco Macedonio, Guglerstrasse 31, 4512 Bellach, Switzerland – francesco.macedonio@hotmail.ch**

## 1. Principles

We process personal data exclusively within the framework of the Swiss Data Protection Act (nDSG/revFADP) and only to the extent necessary for the operation of Facility365.

## 2. What data we process

- **Account data:** name, e-mail, role, password hash, language setting.
- **Operational data:** all content you enter in the app (orders, damages, reports, photos, documents, references to tenants, customers and employees).
- **Technical data:** device type, browser, IP address, access times.
- **Local storage:** for offline operation, changes are temporarily held in the browser storage (localStorage) of your device until synchronised with the server.
- **Push notifications:** browser subscription identifier (feature prepared, only if activated).
- **Public reports without an account:** when tenants, residents or visitors report a damage or emergency via a QR report form, the voluntarily provided data (e.g. name, phone or e-mail, photo) is stored. The legal basis is the legitimate interest in resolving the damage.
- **Microsoft 365 (optional):** only if you activate the connection yourself does the app read e-mails of the connected mailbox to link them to orders. You can disconnect at any time.

## 3. Purpose

Data is only used to provide the service: storage and display of your content, messages, backups, troubleshooting and development. There is **no disclosure to third parties for advertising purposes and no profiling**. The operator does not look into your content: access to customer data only occurs if you expressly authorise it for a support request. Explainer videos and help content are delivered from our own installation – without external video services and without tracking.

## 4. Hosting and processors

- **Web application:** Vercel Inc. (USA) – delivery of the app via the provider's global network.
- **Database, authentication and backups:** Supabase Inc. (USA); the Facility365 project is located in the region **Sweden (Stockholm, EU)**.
- **E-mail:** system e-mails (e.g. account confirmation) are currently sent via the e-mail service of Supabase; a dedicated SMTP provider is not yet configured.

The data protection rules of the respective processors apply. Exclusive storage of all data in Switzerland is currently **not** given; transfers abroad only go to providers with an adequate level of protection.

## 5. Storage duration

Your content remains stored for the duration of the contract. After termination, the data remains available for export for 90 days and is then deleted unless a legal retention obligation exists.

## 6. Your rights

You have the right of access, rectification, deletion, restriction of processing and data portability. Contact francesco.macedonio@hotmail.ch. Right to complain to the FDPIC (Federal Data Protection and Information Commissioner).

## 7. Security

We protect data with encrypted transmission (HTTPS), data separation between organisations at database level, role-based rights management, e-mail verification and regular backups. You are responsible for your own devices and credentials.

## 8. Cookies and local storage

Facility365 uses technically necessary cookies and local storage (e.g. session data, offline queue, settings). There are no marketing or tracking cookies.

## 9. Changes

We may amend this policy; the current version is available in the app under "Legal".
`;

export const LEGAL_TEXTS: Record<string, { agb: string; dpa: string; privacy: string }> = {
  de: { agb: AGB_MD, dpa: DPA_MD, privacy: PRIVACY_MD },
  fr: { agb: LEGAL_NOTE.fr + '\n\n' + AGB_MD_FR, dpa: LEGAL_NOTE.fr + '\n\n' + DPA_MD_FR, privacy: LEGAL_NOTE.fr + '\n\n' + PRIVACY_MD_FR },
  it: { agb: LEGAL_NOTE.it + '\n\n' + AGB_MD_IT, dpa: LEGAL_NOTE.it + '\n\n' + DPA_MD_IT, privacy: LEGAL_NOTE.it + '\n\n' + PRIVACY_MD_IT },
  en: { agb: LEGAL_NOTE.en + '\n\n' + AGB_MD_EN, dpa: LEGAL_NOTE.en + '\n\n' + DPA_MD_EN, privacy: LEGAL_NOTE.en + '\n\n' + PRIVACY_MD_EN },
};
