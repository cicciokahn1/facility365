/**
 * Branchenpakete.
 *
 * Facility365 bleibt ein System; je nach Kunde werden aber nur die Module
 * gebraucht, die zur Branche passen. Ein Paket ist deshalb nur eine Vorauswahl
 * abschaltbarer Module - abgeschaltete Module verschwinden aus Navigation und
 * Suche, ihre Daten bleiben vollstaendig erhalten und kehren beim Einschalten
 * unveraendert zurueck.
 *
 * Ohne gewaehltes Paket ist alles aktiv: bestehende Installationen bleiben
 * unveraendert.
 */
import type { TranslationKey } from '@/lib/i18n/dictionary';
import { AppSettings, IndustryPackage, ModuleKey } from '@/lib/types';

/** Module, die jedes Paket enthaelt; sie lassen sich nicht abschalten. */
export const CORE_MODULES: ModuleKey[] = [
  'dashboard',
  'calendar',
  'today',
  'customers',
  'properties',
  'buildings',
  'plans',
  'rooms',
  'assets',
  'outdoorAreas',
  'documents',
  'orders',
  'maintenances',
  'damages',
  'reports',
  'users',
  'activities',
  'settings',
];

/** Abschaltbare Module in der Reihenfolge der Navigation. */
export const OPTIONAL_MODULES: ModuleKey[] = [
  'organizations',
  'sites',
  'suppliers',
  'sources',
  'energy',
  'solarplants',
  'solaryields',
  'keys',
  'inventory',
  'tools',
  'vehicles',
  'visitors',
  'parking',
  'waste',
  'stock',
  'hazards',
  'workTimes',
  'legionella',
  'rcd',
  'inspections',
  'playgroundchecks',
  'firechecks',
  'audit',
  'walkthrough',
  'cleaning',
  'cleaningtasks',
  'cleaningplans',
  'cleaningareas',
  'cleaners',
  'cleaningchecks',
  'cleaningcomplaints',
  'contracts',
  'quotes',
  'invoices',
  'analytics',
  'portal',
  'microsoft',
  'oncall',
  'oncallperiods',
  'oncallincidents',
  'budgets',
  'pests',
];

/** Pikettdienst als Einheit: Uebersicht, Pikettplan und Notfallmeldungen. */
const ONCALL: ModuleKey[] = ['oncall', 'oncallperiods', 'oncallincidents'];

const CLEANING: ModuleKey[] = [
  'cleaning',
  'cleaningtasks',
  'cleaningplans',
  'cleaningareas',
  'cleaners',
  'cleaningchecks',
  'cleaningcomplaints',
];

const TECHNICS: ModuleKey[] = [
  'energy',
  'solarplants',
  'solaryields',
  'keys',
  'inventory',
  'tools',
  'stock',
];

const CONTROLS: ModuleKey[] = [
  'legionella',
  'rcd',
  'inspections',
  'playgroundchecks',
  'firechecks',
  'audit',
  'walkthrough',
  'handover',
];

const STRUCTURE: ModuleKey[] = ['organizations', 'sites', 'suppliers', 'sources'];

const COMMERCE: ModuleKey[] = ['contracts', 'quotes', 'invoices', 'analytics', 'portal'];

/** Module je Paket; alles Uebrige ist in diesem Paket abgeschaltet. */
const PACKAGES: Record<Exclude<IndustryPackage, '' | 'custom'>, ModuleKey[]> = {
  /** Hauswartfirmen: der volle Umfang. */
  professional: OPTIONAL_MODULES,
  /** Einstieg fuer einzelne Hauswarte und kleine Betriebe: nur die Kernfunktionen. */
  starter: [],
  /** Immobilienverwaltung: Bestand, Betreiberpflichten und Kaufmaennisches. */
  property: [...STRUCTURE, ...TECHNICS, ...CONTROLS, ...COMMERCE, 'vehicles'],
  /** Alters- und Pflegeheime: Hygiene, Reinigung und Nachweise. */
  care: [...STRUCTURE, ...TECHNICS, ...CONTROLS, ...CLEANING, 'contracts', 'analytics'],
  /** Legacy-Paket (nicht mehr verkauft): Betrieb, Technik und Reinigung. */
  institution: [...STRUCTURE, ...TECHNICS, ...CONTROLS, ...CLEANING, 'contracts', 'analytics'],
  /** Industrie: Technik, Fahrzeuge, Werkzeuge, Gefahrstoffe und Kosten. */
  industry: [...STRUCTURE, ...TECHNICS, 'vehicles', ...CONTROLS, ...COMMERCE, 'hazards'],
  /** Gemeinden und oeffentliche Verwaltungen: Betrieb, Reinigung und Berichte. */
  public: [
    ...STRUCTURE,
    ...TECHNICS,
    'vehicles',
    ...CONTROLS,
    ...CLEANING,
    'contracts',
    'analytics',
    'portal',
    'hazards',
    ...ONCALL,
  ],
  /** Spitaeler und Kliniken: wie Care, plus Besucher und Gefahrstoffe. */
  hospital: [
    ...STRUCTURE,
    ...TECHNICS,
    ...CONTROLS,
    ...CLEANING,
    'contracts',
    'analytics',
    'visitors',
    'hazards',
    ...ONCALL,
  ],
  /** Enterprise: vollständiger Umfang ohne individuelle Paketbeschränkung. */
  enterprise: OPTIONAL_MODULES,
};

export const PACKAGE_KEYS: IndustryPackage[] = [
  '',
  'starter',
  'professional',
  'property',
  'care',
  'institution',
  'industry',
  'public',
  'hospital',
  'enterprise',
  'custom',
];

export const packageLabelKey = (key: IndustryPackage): TranslationKey => {
  if (key === '') return 'package.all';
  if (key === 'custom') return 'package.custom';
  return `package.${key}` as TranslationKey;
};

export const packageTargetKey = (key: IndustryPackage): TranslationKey | null => {
  if (key === '') return null;
  return `package.${key}.target` as TranslationKey;
};

/** Preise werden spaeter zentral hier hinterlegt; solange leer, zeigt die App keine Preise. */
export interface PackagePrice {
  currency: 'CHF';
  monthly?: number;
  yearly?: number;
  perUser?: boolean;
}

export const PACKAGE_PRICES: Partial<
  Record<Exclude<IndustryPackage, ''>, PackagePrice>
> = {
  /** Einstiegspaket fuer einzelne Hauswarte und kleine Betriebe. */
  starter: { currency: 'CHF', yearly: 1690 },
  property: { currency: 'CHF', yearly: 5860 },
  industry: { currency: 'CHF', yearly: 7560 },
  care: { currency: 'CHF', yearly: 8420 },
  /** Legacy-Preis fuer bestehende Institution-Mandanten; nicht mehr verkauft. */
  institution: { currency: 'CHF', yearly: 10120 },
  public: { currency: 'CHF', yearly: 10960 },
  /** Spitaeler: Einstiegspreis, groessere Betreiber individuell. */
  hospital: { currency: 'CHF', yearly: 12660 },
  /** Komplettpaket: hoechste Stufe mit festem Preis. */
  professional: { currency: 'CHF', yearly: 15220 },
  /** Enterprise: Kunde stellt das Paket selbst zusammen, Preis individuell. */
  enterprise: { currency: 'CHF' },
};

export const packagePrice = (key: IndustryPackage): PackagePrice | undefined =>
  key === '' ? undefined : PACKAGE_PRICES[key];

export const normalizePackage = (value: string | undefined): IndustryPackage => {
  if (value === 'school') return 'public';
  if (PACKAGE_KEYS.includes(value as IndustryPackage)) return value as IndustryPackage;
  return '';
};

/** Optionale Module, die ein Paket enthaelt (''/'custom'/unbekannt = alle). */
export const packageModules = (key: IndustryPackage): ModuleKey[] => {
  if (key === '' || key === 'custom' || !(key in PACKAGES)) return [...OPTIONAL_MODULES];
  return [...PACKAGES[key as keyof typeof PACKAGES]];
};

/** Module, die ein Paket abschaltet. */
export const disabledByPackage = (key: IndustryPackage): ModuleKey[] => {
  if (key === '' || key === 'custom') return [];
  const included = PACKAGES[key];
  return OPTIONAL_MODULES.filter((module) => !included.includes(module));
};

/** Ist das Modul in dieser Installation aktiv? */
export const moduleEnabled = (settings: AppSettings, module: ModuleKey): boolean => {
  if (!OPTIONAL_MODULES.includes(module)) return true;
  return !(settings.disabledModules ?? []).includes(module);
};
