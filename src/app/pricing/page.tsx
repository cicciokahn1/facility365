'use client';

import Link from 'next/link';
import { useMemo, useState, type FormEvent } from 'react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, Check, Plus } from 'lucide-react';
import { SUPPORT_EMAIL } from '@/lib/branding/support';
import {
  addonModulesOf,
  ADDON_PRICES,
  CATALOG_ORDER,
  firstYearTotal,
  includedGroupsOf,
  MODULE_GROUPS,
  monthlyPrice,
  PACKAGE_INFO,
  SETUP_FEES,
  SETUP_INCLUDED,
  yearlyPrice,
} from '@/lib/packages/catalog';
import { disabledByPackage, packageLabelKey } from '@/lib/packages/packages';
import { moduleByKey } from '@/lib/modules';
import { useI18n, useT } from '@/lib/i18n/provider';
import { ADDON_DESC_I18N, GROUP_I18N, PACKAGE_INFO_I18N, PRICING_STRINGS } from '@/lib/packages/catalog-i18n';
import type { IndustryPackage, ModuleKey } from '@/lib/types';

/** Kurzbeschreibung je Zusatzmodul – ein Satz, was es bringt. */
const ADDON_DESC: Partial<Record<ModuleKey, string>> = {
  organizations: 'Mehrere Kundenorganisationen oder Verwaltungen in einem Konto führen.',
  hazards: 'Gefahrstoffe, Gefahrenpiktogramme und Sicherheitsdatenblätter verwalten.',
  sites: 'Mehrere Standorte oder Werke getrennt verwalten.',
  suppliers: 'Firmenliste mit Kontakten, Aufträgen und Rechnungen je Lieferant.',
  sources: 'Bewährte Bezugsquellen und Anbieter sammeln.',
  keys: 'Schlüsselausgabe mit Abgabe-/Rückgabe-Beleg zum Unterschreiben.',
  inventory: 'Inventar mit Standort, Anschaffung und Wert führen.',
  waste: 'Entsorgungsstellen mit Abfallart und Aushang zum Ausdrucken.',
  tools: 'Werkzeuge ausleihen, zurückgeben und zuordnen.',
  stock: 'Lagerbestände mit Mindestmenge und automatischem Abbruch.',
  visitors: 'Besucher ein-/auschecken und Parkplätze vergeben – beides in einem Modul.',
  microsoft: 'Outlook/M365: Mails einer Liegenschaft zuordnen und Termine abgleichen.',
  workTimes: 'Monatsblatt mit Stunden, Ferien, Absenzen und Überzeit.',
  pests: 'Schädlinge und Ungeziefer: Meldung, Massnahmen und Protokoll.',
  absences: 'Ferien, Krankheit und Absenzen der Mitarbeitenden mit Vertretung planen.',
  meterreadings: 'Zählerstände von Strom, Wasser, Gas und Wärme mit Datum erfassen.',
  warranties: 'Garantie-Enddaten je Anlage und Handwerker im Blick behalten.',
  solarplants: 'Solaranlagen mit Leistung, Einweisung und Dokumenten verwalten.',
  solaryields: 'Solarerträge erfassen und auswerten.',
  vehicles: 'Fahrzeuge und Maschinen mit Service, Kontrolle und Übergaben.',
  legionella: 'Legionellen-Kontrollen nachweisen (Temperatur, Systeme).',
  rcd: 'FI-Schutzschalter-Kontrollen nachweisen.',
  inspections: 'Eigene Kontrollen mit Intervall und nächstem Termin.',
  playgroundchecks: 'Spielplatzkontrollen dokumentieren.',
  firechecks: 'Feuerwehr- und Brandschutzkontrollen dokumentieren.',
  audit: 'Betreiberpflichten-Nachweis als Bericht und PDF.',
  walkthrough: 'Technischer Rundgang durchs Gebäude mit Mängelerfassung.',
  handover: 'Objektübergabe mit Checkliste und Protokoll.',
  cleaning: 'Reinigungspläne, Aufgaben, Kontrollen und Reklamationen.',
  cleaningtasks: 'Reinigungsaufgaben pro Raum und Tag mit Abhaken.',
  cleaningplans: 'Reinigungspläne mit Häufigkeit und Verantwortlichen.',
  cleaningareas: 'Reinigungsbereiche und Räume zuordnen.',
  cleaners: 'Reinigungskräfte mit Rollen und Stundensätzen verwalten.',
  cleaningchecks: 'Qualitätskontrollen der Reinigung dokumentieren.',
  cleaningcomplaints: 'Reinigungsreklamationen erfassen und abarbeiten.',
  contracts: 'Verträge mit Laufzeit, Kündigungsfrist und Erinnerung.',
  quotes: 'Offerten mit Assistent, Positionen und Vorlagen-Druck.',
  invoices: 'Rechnungen mit Assistent, Zeit-Erfassung und QR-Einzahlungsschein.',
  analytics: 'Auswertungen: Aufträge, Kosten, Kontrollen je Zeitraum und Liegenschaft.',
  portal: 'Kundenportal: Kunden sehen ihre Aufträge, Rapporte und Dokumente.',
};
import { formatMoney } from '@/lib/utils/format';

type PackageKey = (typeof CATALOG_ORDER)[number];

/** Pakete mit festem Jahrespreis, die direkt gekauft werden koennen. */
const SELLABLE: PackageKey[] = [
  'starter',
  'property',
  'industry',
  'care',
  'public',
  'professional',
];

/** Alle Pakete in klarer Reihenfolge: vom kleinen Einstieg bis zum Baukasten. */
const DISPLAY_PACKAGES: PackageKey[] = [
  'starter',
  'property',
  'industry',
  'care',
  'institution',
  'public',
  'hospital',
  'professional',
  'enterprise',
];

const money = (value: number | null): string =>
  value === null ? 'Auf Anfrage' : formatMoney(value);

const MonthlyPrice = ({ pkg }: { pkg: PackageKey }) => {
  const monthly = monthlyPrice(pkg);
  if (monthly === null) return <p className="text-xl font-semibold">Individuelles Angebot</p>;
  return (
    <p>
      {PACKAGE_INFO[pkg].priceFrom && (
        <span className="text-sm font-medium text-muted-foreground">ab </span>
      )}
      <span className="text-2xl font-semibold">{formatMoney(monthly)}</span>
      <span className="text-sm text-muted-foreground"> / Monat</span>
    </p>
  );
};

export default function PricingPage() {
  const { language } = useI18n();
  const lang = language === 'de' ? null : (language as 'fr' | 'it' | 'en');
  const pt = (key: string, fallback: string): string =>
    (lang ? PRICING_STRINGS[lang][key] : undefined) ?? fallback;
  const pkgInfo = (key: PackageKey) =>
    lang ? { ...PACKAGE_INFO[key], ...PACKAGE_INFO_I18N[lang][key] } : PACKAGE_INFO[key];
  const groupInfo = (groupKey: string) => {
    const group = MODULE_GROUPS[groupKey as keyof typeof MODULE_GROUPS];
    const tr = lang ? GROUP_I18N[lang][groupKey] : undefined;
    return tr ?? group;
  };
  const addonDesc = (module: ModuleKey): string | undefined =>
    (lang ? ADDON_DESC_I18N[lang][module] : undefined) ?? ADDON_DESC[module];
  const usersText = lang ? pt('usersUnlimited', 'unbegrenzt') : 'unbegrenzt';

  const t = useT();
  const [selectedPackage, setSelectedPackage] = useState<PackageKey>('property');
  const [selectedAddons, setSelectedAddons] = useState<ModuleKey[]>([]);
  const [contact, setContact] = useState({ name: '', company: '', email: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const addons = addonModulesOf(selectedPackage);
  const addonLabels = useMemo(
    () => selectedAddons.map((module) => t(moduleByKey(module).labelKey)),
    [selectedAddons, t],
  );

  /** Live-Preisschaetzung: Paket-Monatspreis + gewaehlte Zusatzmodule. */
  /** Besucher & Parkplaetze werden als ein kombiniertes Zusatzmodul angeboten:
      der Preis von 'visitors' gilt fuer beide, 'parking' zaehlt nicht extra. */
  const addonMonthly = selectedAddons.reduce(
    (sum, module) => sum + (module === 'parking' ? 0 : (ADDON_PRICES[module] ?? 0)),
    0,
  );
  const packageMonthly = monthlyPrice(selectedPackage);
  const estimateMonthly = (packageMonthly ?? 0) + addonMonthly;
  /** Jahresschaetzung: echter Jahrespreis des Pakets + 12x Zusatzmodule,
      nicht gerundeter Monatsbetrag mal 12 (sonst weicht das Jahr ab). */
  const packageYearly = yearlyPrice(selectedPackage);
  const estimateYearly =
    (packageYearly ?? (packageMonthly ?? 0) * 12) + addonMonthly * 12;

  const offerHref = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
    `Facility365 Angebot – ${t(packageLabelKey(selectedPackage))}`,
  )}&body=${encodeURIComponent(
    `Paket: ${t(packageLabelKey(selectedPackage))}\n\nZusatzmodule:\n${addonLabels.join('\n') || '–'}`,
  )}`;

  const choosePackage = (key: PackageKey) => {
    setSelectedPackage(key);
    setSelectedAddons([]);
  };

  const toggleAddon = (module: ModuleKey, checked: boolean) =>
    setSelectedAddons((current) => {
      const keys: ModuleKey[] =
        module === 'visitors' && addons.includes('parking') ? ['visitors', 'parking'] : [module];
      return checked
        ? [...new Set([...current, ...keys])]
        : current.filter((item) => !keys.includes(item));
    });

  const submitOffer = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const response = await fetch('/api/offer-request', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        name: contact.name,
        company: contact.company,
        email: contact.email,
        package: t(packageLabelKey(selectedPackage)),
        modules: addonLabels,
        message: contact.message,
      }),
    }).catch(() => null);
    if (response?.ok) {
      setSubmitted(true);
      return;
    }
    const body = [
      `Name: ${contact.name}`,
      `Firma: ${contact.company}`,
      `E-Mail: ${contact.email}`,
      '',
      `Paket: ${t(packageLabelKey(selectedPackage))}`,
      '',
      'Zusatzmodule:',
      ...(addonLabels.length ? addonLabels : ['–']),
      '',
      contact.message ? `Nachricht:\n${contact.message}` : '',
    ]
      .filter(Boolean)
      .join('\n');
    window.location.href = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
      `Facility365 Angebotsanfrage – ${contact.company || contact.name}`,
    )}&body=${encodeURIComponent(body)}`;
    setSubmitted(true);
  };

  return (
    <main className="min-h-screen bg-muted/30 px-4 py-10">
      <div className="mx-auto flex max-w-6xl flex-col gap-10">
        <div>
          <Button asChild variant="ghost" size="sm" className="-ml-2">
            <Link href="/login" data-testid="pricing-back">
              <ArrowLeft className="size-4" aria-hidden />
              {t('action.back')}
            </Link>
          </Button>
        </div>
        <header className="text-center">
          <p className="text-sm font-medium text-primary">Facility365</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">{t('pricing.title')}</h1>
          <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
{pt('intro', 'Jedes Paket ist für eine Branche zugeschnitten – vom Starter-Paket für einzelne Hauswarte bis zum Komplettpaket Professional. Wählen Sie das passende Paket, ergänzen Sie bei Bedarf Zusatzmodule und fordern Sie ein persönliches Angebot an. Alle Preise in CHF, inkl. MwSt. – Pakete und Zusatzmodule.')}
          </p>
          <div className="mx-auto mt-4 flex max-w-2xl flex-col items-center gap-1 text-sm">
            <p className="font-medium text-primary">
              {pt('trial', '30 Tage kostenlos testen – keine Kreditkarte erforderlich')}
            </p>
            <p className="text-muted-foreground">
              {pt('sub', 'Einfaches Jahres-Abo · Keine Gebühren pro Gebäude oder Liegenschaft')}
            </p>
          </div>
          <div className="mx-auto mt-5 grid max-w-3xl gap-2 text-left text-sm sm:grid-cols-2">
            {[
              pt('point1', 'Ein Fixpreis für die ganze Firma – alle Gebäude inklusive'),
              pt('point2', 'Pikett- & Notfallmeldung direkt eingebaut'),
              pt('point3', 'Alles in einem: Rechnungen, Reinigung, Zeiterfassung integriert'),
              pt('point4', 'Offline-fähig, 4 Sprachen (DE/FR/IT/EN), ohne App-Installation'),
            ].map((point) => (
              <p key={point} className="flex items-start gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                {point}
              </p>
            ))}
          </div>
        </header>

        {/* Paketkarten */}
        <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {DISPLAY_PACKAGES.map((key) => {
            const pkg = pkgInfo(key);
            const selected = key === selectedPackage;
            const setup = SETUP_FEES[key];
            const total = firstYearTotal(key);
            return (
              <Card
                key={key}
                className={selected ? 'border-primary ring-2 ring-primary/20' : ''}
              >
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-start justify-between gap-2 text-lg">
                    <span>{t(packageLabelKey(key))}</span>
                    <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-normal text-muted-foreground">
                      {pkg.target.includes('Gemeinden') || pkg.target.includes('communes') || pkg.target.includes('comuni') || pkg.target.includes('unicipal') ? pt('publicSector', 'Öffentlich') : pt('company', 'Unternehmen')}
                    </span>
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">{pkg.summary}</p>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                  <div>
                    <MonthlyPrice pkg={key} />
                    {yearlyPrice(key) !== null && (
                      <p className="text-xs text-muted-foreground">
                        {pt('monthlyCalc', 'umgerechneter Monatspreis – Abrechnung erfolgt als Jahresrechnung')} (
                        {PACKAGE_INFO[key].priceFrom ? pt('from', 'ab ') : ''}
                        {formatMoney(yearlyPrice(key)!)}{pt('perYear', '/Jahr')})
                      </p>
                    )}
                  </div>
                  <p className="text-sm">
                    <span className="font-medium">{t('pricing.forLabel')}</span> {pkg.target}
                  </p>
                  <p className="text-sm">
                    <span className="font-medium">{pt('usersLabel', 'Benutzer:')}</span> {lang ? usersText : pkg.users}
                  </p>
                  <p className="text-sm text-muted-foreground">{pkg.benefit}</p>
                  <div className="text-sm">
                    <p className="font-medium">{pt('includedAreas', 'Enthaltene Bereiche')}</p>
                    <ul className="mt-1 space-y-1">
                      {(key === 'enterprise'
                        ? Object.keys(MODULE_GROUPS)
                        : PACKAGE_INFO[key].groups
                      ).map((groupKey) => {
                        const display = groupInfo(groupKey);
                        return (
                        <li key={groupKey} className="flex items-start gap-2">
                          <Check className="mt-0.5 size-4 text-primary" aria-hidden />
                          <span>
                            <span className="font-medium">{display.title}</span>{' '}
                            <span className="text-muted-foreground">– {display.description}</span>
                          </span>
                        </li>
                        );
                      })}
                    </ul>
                    {addonModulesOf(key).length > 0 && (
                      <p className="mt-2 text-xs text-muted-foreground">
                        <span className="font-medium text-foreground">{pt('notIncluded', 'Nicht enthalten:')}</span>{' '}
                        {addonModulesOf(key)
                          .slice(0, 6)
                          .map((module) => t(moduleByKey(module).labelKey))
                          .join(', ')}
                        {addonModulesOf(key).length > 6 && ' …'} {pt('addonBelow', '– unten als Zusatzmodul zubuchbar.')}
                      </p>
                    )}
                  </div>
                  <div className="rounded-lg bg-muted/50 p-3 text-sm">
                    <p>
                      <span className="font-medium">{pt('setupOnce', 'Einmalige Einrichtung:')}</span>{' '}
                      {setup === null ? pt('inOffer', 'im Angebot ausgewiesen') : formatMoney(setup)}
                    </p>
                    <p>
                      <span className="font-medium">{pt('yearCost', 'Kosten Jahr 1:')}</span>{' '}
                      {total === null
                        ? pt('byOffer', 'nach Angebot')
                        : setup === null
                          ? `${formatMoney(total)} ${pt('plusSetup', '+ Einrichtung')}`
                          : formatMoney(total)}
                    </p>
                  </div>
                  <div className="mt-auto flex flex-col gap-2">
                    <Button
                      variant={selected ? 'default' : 'outline'}
                      onClick={() => choosePackage(key)}
                      aria-pressed={selected}
                    >
                      {selected ? pt('selected', 'Ausgewählt') : pt('choose', 'Paket wählen')}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </section>

        {/* Vergleichstabelle */}
        <Card>
          <CardHeader>
            <CardTitle>{pt('compare', 'Paketvergleich')}</CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full min-w-[52rem] text-left text-sm">
              <thead className="border-b text-muted-foreground">
                <tr>
                  <th className="px-3 py-3 font-medium">{pt('area', 'Bereich')}</th>
                  {DISPLAY_PACKAGES.map((key) => (
                    <th key={key} className="px-3 py-3 font-medium">
                      {t(packageLabelKey(key)).replace('Facility365 ', '')}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(['structure', 'technics', 'controls', 'cleaning', 'commerce'] as const).map(
                  (groupKey) => (
                    <tr key={groupKey} className="border-b">
                      <td className="px-3 py-3 font-medium">{groupInfo(groupKey).title}</td>
                      {DISPLAY_PACKAGES.map((key) => (
                        <td key={key} className="px-3 py-3">
                          {PACKAGE_INFO[key].groups.includes(groupKey) ? (
                            <Check className="size-4 text-primary" aria-label={pt('included', 'enthalten')} />
                          ) : (
                            <Plus className="size-4 text-muted-foreground" aria-label={pt('addonAria', 'Zusatzmodul')} />
                          )}
                        </td>
                      ))}
                    </tr>
                  ),
                )}
                {(
                  [
                    'contracts',
                    'analytics',
                    'portal',
                    'vehicles',
                    'visitors',
                    'hazards',
                    'waste',
                    'parking',
                  ] as ModuleKey[]
                ).map((module) => (
                  <tr key={module} className="border-b">
                    <td className="px-3 py-3 font-medium">
                      {t(moduleByKey(module).labelKey)}
                    </td>
                    {DISPLAY_PACKAGES.map((key) => (
                      <td key={key} className="px-3 py-3">
                        {!disabledByPackage(key).includes(module) ? (
                          <Check className="size-4 text-primary" aria-label={pt('included', 'enthalten')} />
                        ) : module === 'waste' ? (
                          <span className="text-muted-foreground">–</span>
                        ) : (
                          <Plus className="size-4 text-muted-foreground" aria-label={pt('addonAria', 'Zusatzmodul')} />
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
                <tr className="border-b">
                  <td className="px-3 py-3 font-medium">{pt('monthlyPrice', 'Monatspreis')}</td>
                  {DISPLAY_PACKAGES.map((key) => (
                    <td key={key} className="px-3 py-3">
                      {money(monthlyPrice(key))}
                    </td>
                  ))}
                </tr>
                <tr className="border-b">
                  <td className="px-3 py-3 font-medium">{pt('yearlyPrice', 'Jahrespreis')}</td>
                  {DISPLAY_PACKAGES.map((key) => (
                    <td key={key} className="px-3 py-3">
                      {PACKAGE_INFO[key].priceFrom && yearlyPrice(key) !== null
                        ? `${pt('from', 'ab ')}${money(yearlyPrice(key))}`
                        : money(yearlyPrice(key))}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-3 py-3 font-medium">{pt('setupOneTime', 'Einrichtung (einmalig)')}</td>
                  {DISPLAY_PACKAGES.map((key) => (
                    <td key={key} className="px-3 py-3">
                      {SETUP_FEES[key] === null ? pt('inOffer', 'im Angebot') : formatMoney(SETUP_FEES[key]!)}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
            <p className="mt-3 text-xs text-muted-foreground">
              {pt('legend', 'Legende: Häkchen = im Paket enthalten, Plus = als Zusatzmodul zubuchbar. Grundfunktionen (Dashboard, Kalender, Kunden, Liegenschaften, Aufträge, Schäden, Rapporte, Benutzer) sind in jedem Paket enthalten.')}
            </p>
          </CardContent>
        </Card>

        {/* Vergleich mit klassischen CAFM-Systemen – bewusst ohne Firmennamen */}
        <Card>
          <CardHeader>
            <CardTitle>{t('pricing.vsCafm')}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <p className="text-sm text-muted-foreground">
              {pt('cafmIntro', 'Grosse CAFM-Plattformen sind für Konzerne und öffentliche Verwaltungen gebaut – mit Beratungsprojekt, Schulung und individuellem Preis. Facility365 ist für Hauswart-Firmen, Verwaltungen und KMU gemacht, die heute anfangen wollen.')}
            </p>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[36rem] text-left text-sm">
                <thead className="border-b text-muted-foreground">
                  <tr>
                    <th className="px-3 py-3 font-medium"></th>
                    <th className="px-3 py-3 font-medium">Facility365</th>
                    <th className="px-3 py-3 font-medium">{pt('classicCafm', 'Klassische CAFM-Systeme')}</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    [pt('row1a', 'Einstieg'), pt('row1b', 'Heute registrieren, sofort loslegen'), pt('row1c', 'Beratungsprojekt über Wochen')],
                    [pt('row2a', 'Preis'), pt('row2b', 'Fixes Jahres-Abo, transparent'), pt('row2c', 'Individuell, oft mehrere Tausend CHF')],
                    [pt('row3a', 'Bedienung'), pt('row3b', 'Ohne Schulung verständlich'), pt('row3c', 'Schulung und Konfiguration nötig')],
                    [pt('row4a', 'Schadenmeldung'), pt('row4b', 'QR-Code, ohne Login für Meldende'), pt('row4c', 'Meist nur mit Konto/Service Desk')],
                    [pt('row5a', 'Pikett & Notfall'), pt('row5b', 'Eingebaut: Plan, Meldung, Aushang'), pt('row5c', 'Selten vorhanden oder Zusatzmodul')],
                    [pt('row6a', 'Vertrag'), pt('row6b', 'Jährlich kündbar, keine Beraterpflicht'), pt('row6c', 'Meist mehrjährig, Berater nötig')],
                  ].map(([label, ours, theirs]) => (
                    <tr key={label} className="border-b">
                      <td className="px-3 py-3 font-medium">{label}</td>
                      <td className="px-3 py-3">
                        <span className="flex items-start gap-2">
                          <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                          {ours}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-muted-foreground">{theirs}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Zusatzmodule */}
        <Card>
          <CardHeader>
            <CardTitle>{pt('addonsTitle', '2. Zusatzmodule (optional)')}</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {addons
              .filter((module) => module !== 'parking' || !addons.includes('visitors'))
              .map((module) => {
              const price = module === 'parking' ? undefined : ADDON_PRICES[module];
              return (
                <label
                  key={module}
                  className="flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-3 hover:bg-muted"
                >
                  <Checkbox
                    checked={selectedAddons.includes(module)}
                    onCheckedChange={(checked) => toggleAddon(module, checked === true)}
                  />
                  <span className="flex-1 text-sm">
                    <span className="block font-medium">
                      {module === 'visitors' && addons.includes('parking')
                        ? pt('visitorsParking', 'Besucher & Parkplätze')
                        : t(moduleByKey(module).labelKey)}
                    </span>
                    {addonDesc(module) ? (
                      <span className="block text-xs text-muted-foreground">{addonDesc(module)}</span>
                    ) : null}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {price === undefined ? pt('onRequest', 'auf Anfrage') : `+ ${formatMoney(price)}${pt('perMonth', '/Mt.')}`}
                  </span>
                </label>
              );
            })}
            {addons.length === 0 && (
              <p className="text-sm text-muted-foreground sm:col-span-3">
                {pt('allIncluded', 'Dieses Paket enthält bereits alle verfügbaren Module.')}
              </p>
            )}
            {addonMonthly > 0 && (
              <p className="text-sm font-medium sm:col-span-3">
                {pt('chosenAddons', 'Gewählte Zusatzmodule: +')} {formatMoney(addonMonthly)}{pt('perMonth', '/Mt.')}
              </p>
            )}
          </CardContent>
        </Card>

        {/* Preisschaetzung */}
        <Card className="border-primary/40 bg-primary/5">
          <CardHeader>
            <CardTitle>{pt('estimateTitle', 'Geschätzte Kosten')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-sm">
            {packageMonthly !== null ? (
              <>
                <p>
                  {pt('pkgLabel', 'Paket:')} {formatMoney(packageMonthly)}{pt('perMonth', '/Mt.')} ({formatMoney(yearlyPrice(selectedPackage)!)}{pt('perYear', '/Jahr')})
                </p>
                <p>{pt('addonsLabel', 'Zusatzmodule: +')} {formatMoney(addonMonthly)}{pt('perMonth', '/Mt.')}</p>
                <p className="pt-1 text-lg font-semibold">
                  {pt('totalLabel', 'Total:')} {formatMoney(estimateMonthly)}{pt('perMonth', '/Mt.')} ·{' '}
                  {formatMoney(estimateYearly)}{pt('perYear', '/Jahr')}
                </p>
              </>
            ) : (
              <>
                <p>{pt('chosenModules', 'Gewählte Module:')} {formatMoney(addonMonthly)}{pt('perMonth', '/Mt.')} {pt('indicative', '(Richtwert)')}</p>
                <p className="pt-1 text-lg font-semibold">
                  {pt('individualOffer', 'Der Gesamtpreis wird nach deiner Auswahl individuell offeriert.')}
                </p>
              </>
            )}
            <p className="text-xs text-muted-foreground">
              {pt('estimateNote', 'Schätzung ohne Einrichtung – die genauen Konditionen stehen im persönlichen Angebot.')}
            </p>
          </CardContent>
        </Card>

        {/* Einrichtung */}
        <Card>
          <CardHeader>
            <CardTitle>{pt('setupTitle', 'Einrichtung (einmalig)')}</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-1 text-sm">
              {SETUP_INCLUDED.map((item, index) => (
                <li key={item} className="flex items-start gap-2">
                  <Check className="mt-0.5 size-4 text-primary" aria-hidden />
                  {lang ? pt(`setup${index + 1}`, item) : item}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-muted-foreground">
              {pt('setupNote', 'Datenübernahme, umfangreiche Schulungen und individuelle Konfiguration werden bei Bedarf separat offeriert. Die genauen Einrichtungsbeträge richten sich nach Paket und Aufwand und werden transparent im persönlichen Angebot ausgewiesen.')}
            </p>
          </CardContent>
        </Card>

        {/* Migration und Einrichtung transparent */}
        <Card>
          <CardHeader>
            <CardTitle>{pt('migrationTitle', 'Migration und Einrichtung – transparent')}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <p className="text-sm text-muted-foreground">
              {pt('migrationIntro', 'Wir übernehmen deine bestehenden Listen und Dokumente. Festpreise, keine Überraschungen:')}
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border p-4">
                <p className="font-medium">{pt('migBasic', 'Basis-Migration')}</p>
                <p className="mt-1 text-lg font-semibold text-primary">{pt('migBasicPrice', 'CHF 490 pauschal')}</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  {pt('migBasicDesc', 'Import deiner Listen (Excel/CSV), Hochladen der Dokumente und 2 Stunden gemeinsame Einrichtung.')}
                </p>
              </div>
              <div className="rounded-lg border p-4">
                <p className="font-medium">{pt('migLarge', 'Grosse Migration')}</p>
                <p className="mt-1 text-lg font-semibold text-primary">{pt('migLargePrice', 'CHF 100/Stunde, mit vorher genannter Obergrenze')}</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  {pt('migLargeDesc', 'Mehrere Standorte, Papierarchive, komplexe Strukturen – wir schätzen den Aufwand vorher und nennen ein Maximum (z. B. max. CHF 1’500).')}
                </p>
              </div>
            </div>
            <p className="rounded-lg bg-primary/10 p-3 text-sm font-medium text-primary">
              {pt('migPilot', 'Pilotkunden 2026: Migration kostenlos im Austausch gegen eine Referenz.')}
            </p>
            <p className="text-xs text-muted-foreground">
              {pt('migScanNote', 'Gut zu wissen: Papierdokumente müssen eingescannt werden – das ist die einzige echte Handarbeit. Wir empfehlen, nur das Wichtige zu übernehmen: laufende Verträge, aktuelle Kontrollen, aktive Schlüssel.')}
            </p>
          </CardContent>
        </Card>

        {/* Angebotsformular */}
        <Card>
          <CardHeader>
            <CardTitle>{pt('offerTitle', '3. Angebot anfordern')}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-4 text-sm text-muted-foreground">
              {pt('selection', 'Auswahl:')} <strong>{t(packageLabelKey(selectedPackage))}</strong>
              {selectedAddons.length > 0 && ` + ${addonLabels.join(', ')}`}
            </p>
            <form className="grid gap-4 sm:grid-cols-2" onSubmit={submitOffer}>
              <div className="grid gap-2">
                <Label htmlFor="offer-name">{pt('nameLabel', 'Name')}</Label>
                <Input
                  id="offer-name"
                  required
                  value={contact.name}
                  onChange={(event) => setContact({ ...contact, name: event.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="offer-company">{pt('companyLabel', 'Firma')}</Label>
                <Input
                  id="offer-company"
                  required
                  value={contact.company}
                  onChange={(event) => setContact({ ...contact, company: event.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="offer-email">{pt('emailLabel', 'E-Mail')}</Label>
                <Input
                  id="offer-email"
                  type="email"
                  required
                  value={contact.email}
                  onChange={(event) => setContact({ ...contact, email: event.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="offer-message">{pt('messageLabel', 'Nachricht (optional)')}</Label>
                <Textarea
                  id="offer-message"
                  value={contact.message}
                  onChange={(event) => setContact({ ...contact, message: event.target.value })}
                />
              </div>
              <div className="flex flex-col gap-2 sm:col-span-2 sm:flex-row sm:items-center">
                <Button type="submit" size="lg">
                  {pt('requestOffer', 'Angebot anfordern')}
                </Button>
                {submitted && (
                  <p className="text-sm text-muted-foreground">
                    {pt('thanks', 'Danke! Die Angebotsanfrage wurde gesendet. Wir melden uns mit einem persönlichen Angebot.')}
                  </p>
                )}
              </div>
            </form>
          </CardContent>
        </Card>

        <div className="flex justify-center gap-3">
          <Button asChild size="lg">
            <a href={offerHref}>{pt('requestByEmail', 'Auswahl per E-Mail anfordern')}</a>
          </Button>
          <Button asChild variant="outline">
            <Link href="/login">{pt('toLogin', 'Zur Anmeldung')}</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
