/**
 * Modulverzeichnis.
 *
 * Eine einzige Liste bestimmt Navigation, Adressen, Symbole und Gruppierung.
 * Ein neues Modul wird hier eingetragen und erscheint ueberall - in der
 * Seitenleiste, in der Telefonnavigation und in der globalen Suche.
 */
import {
  Boxes,
  Brush,
  Building2,
  CalendarClock,
  CalendarDays,
  ClipboardCheck,
  ClipboardList,
  Clock3,
  DoorClosed,
  Droplets,
  FileSignature,
  FileSpreadsheet,
  FileText,
  Files,
  Gauge,
  Handshake,
  Headset,
  Home,
  KeyRound,
  LayoutDashboard,
  LifeBuoy,
  ListChecks,
  Map as MapIcon,
  MailPlus,
  MapPin,
  MessageSquareWarning,
  NotebookPen,
  Network,
  PackageSearch,
  Receipt,
  type LucideIcon,
  Settings,
  Snowflake,
  Sun,
  SunMedium,
  Trees,
  ShieldAlert,
  Siren,
  ShieldCheck,
  ShoppingBag,
  SprayCan,
  Star,
  FlameKindling,
  ToyBrick,
  Trash2,
  Truck,
  UserCog,
  Users,
  Wrench,
  Zap,
} from "lucide-react";

import type { TranslationKey } from "@/lib/i18n/dictionary";
import { CollectionKey, ModuleKey } from "@/lib/types";

/**
 * Hauptordner der Navigation. `overview` steht ohne Ordner zuoberst, alle
 * uebrigen Ordner klappen erst beim Oeffnen auf.
 */
export type NavGroup =
  | "overview"
  | "objects"
  | "technics"
  | "work"
  | "oncall"
  | "cleaning"
  | "outdoor"
  | "energy"
  | "operations"
  | "documents"
  | "analytics"
  | "users"
  | "admin"
  | "system";

export interface ModuleDefinition {
  key: ModuleKey;
  /** Sammlung in der Datenschicht; fehlt bei Dashboard, Berichte und Einstellungen. */
  collection?: CollectionKey;
  path: string;
  icon: LucideIcon;
  group: NavGroup;
  labelKey: TranslationKey;
  singularKey: TranslationKey;
  /** Versteckt das Modul in Menue und Navigation, ohne seine Seiten zu sperren. */
  hideFromNav?: boolean;
}

/**
 * Module, die im einfachen Modus nicht im Menue erscheinen.
 *
 * Die Seiten bleiben erreichbar; die Liste betrifft nur die Navigation.
 */
export const SIMPLE_HIDDEN_KEYS: ReadonlySet<ModuleKey> = new Set([
  "appointments",
  "organizations",
  "sites",
  "legionella",
  "rcd",
  "firechecks",
  "playgroundchecks",
  "audit",
  "walkthrough",
  "handover",
  "cleaning",
  "cleaningplans",
  "cleaningareas",
  "cleaners",
  "cleaningchecks",
  "cleaningcomplaints",
  "energy",
  "solarplants",
  "solaryields",
  "sources",
  "keys",
  "inventory",
  "tools",
  "visitors",
  "parking",
  "waste",
  "stock",
  "hazards",
  "vehicles",
  "portal",
  "documents",
  "contracts",
  "quotes",
  "users",
  "activities",
  "tickets",
  "myArea",
  "favorites",
  "today",
]);

/**
 * Fachliche Reihenfolge innerhalb der Ordner.
 *
 * Die Sammlung und die Adresse eines Moduls bleiben unveraendert; diese
 * Reihenfolge betrifft ausschliesslich die Darstellung in der Navigation.
 */
const NAVIGATION_ORDER: ModuleKey[] = [
  "dashboard",
  "calendar",
  "today",
  "favorites",
  "myArea",
  "customers",
  "organizations",
  "sites",
  "properties",
  "buildings",
  "plans",
  "rooms",
  "assets",
  "maintenances",
  "legionella",
  "rcd",
  "firechecks",
  "playgroundchecks",
  "damages",
  "orders",
  "tickets",
  "oncall",
  "oncallperiods",
  "oncallincidents",
  "workTimes",
  "handover",
  "cleaning",
  "cleaningtasks",
  "cleaningplans",
  "cleaningareas",
  "cleaners",
  "cleaningchecks",
  "cleaningcomplaints",
  "outdoorAreas",
  "energy",
  "solarplants",
  "solaryields",
  "suppliers",
  "sources",
  "keys",
  "inventory",
  "tools",
  "visitors",
  "parking",
  "waste",
  "stock",
  "hazards",
  "vehicles",
  "portal",
  "documents",
  "contracts",
  "quotes",
  "analytics",
  "audit",
  "walkthrough",
  "users",
  "activities",
  "microsoft",
  "reports",
  "invoices",
  "trash",
  "help",
  "settings",
];

const navigationIndex = new Map(
  NAVIGATION_ORDER.map((key, index) => [key, index]),
);

export const sortNavigationModules = (
  modules: ModuleDefinition[],
): ModuleDefinition[] =>
  [...modules].sort(
    (left, right) =>
      (navigationIndex.get(left.key) ?? Number.MAX_SAFE_INTEGER) -
      (navigationIndex.get(right.key) ?? Number.MAX_SAFE_INTEGER),
  );

export const MODULES: ModuleDefinition[] = [
  {
    key: "dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
    group: "overview",
    labelKey: "module.dashboard",
    singularKey: "module.dashboard",
  },
  {
    key: "myArea",
    path: "/me",
    icon: NotebookPen,
    group: "overview",
    labelKey: "module.myArea",
    singularKey: "module.myArea",
  },
  {
    key: "calendar",
    path: "/calendar",
    icon: CalendarDays,
    group: "overview",
    labelKey: "module.calendar",
    singularKey: "module.calendar",
  },
  {
    key: "appointments",
    collection: "appointments",
    path: "/appointments",
    icon: CalendarClock,
    group: "overview",
    labelKey: "module.appointments",
    singularKey: "module.appointments.singular",
    hideFromNav: true,
  },
  {
    key: "today",
    path: "/today",
    icon: Sun,
    group: "overview",
    labelKey: "module.today",
    singularKey: "module.today",
  },
  {
    key: "favorites",
    path: "/favorites",
    icon: Star,
    group: "overview",
    labelKey: "module.favorites",
    singularKey: "module.favorites",
  },
  {
    key: "customers",
    collection: "customers",
    path: "/customers",
    icon: Users,
    group: "objects",
    labelKey: "module.customers",
    singularKey: "module.customers.singular",
  },
  {
    key: "suppliers",
    collection: "suppliers",
    path: "/suppliers",
    icon: Truck,
    group: "operations",
    labelKey: "module.suppliers",
    singularKey: "module.suppliers.singular",
  },
  {
    key: "sources",
    collection: "sources",
    path: "/sources",
    icon: ShoppingBag,
    group: "operations",
    labelKey: "module.sources",
    singularKey: "module.sources.singular",
  },
  {
    key: "organizations",
    collection: "organizations",
    path: "/organizations",
    icon: Network,
    group: "objects",
    hideFromNav: true,
    labelKey: "module.organizations",
    singularKey: "module.organizations.singular",
  },
  {
    key: "sites",
    collection: "sites",
    path: "/sites",
    icon: MapPin,
    group: "objects",
    hideFromNav: true,
    labelKey: "module.sites",
    singularKey: "module.sites.singular",
  },
  {
    key: "properties",
    collection: "properties",
    path: "/properties",
    icon: Home,
    group: "objects",
    labelKey: "module.properties",
    singularKey: "module.properties.singular",
  },
  {
    key: "buildings",
    collection: "buildings",
    path: "/buildings",
    icon: Building2,
    group: "objects",
    labelKey: "module.buildings",
    singularKey: "module.buildings.singular",
  },
  {
    key: "plans",
    hideFromNav: true,
    path: "/plans",
    icon: MapIcon,
    group: "objects",
    labelKey: "module.plans",
    singularKey: "module.plans.singular",
  },
  {
    key: "rooms",
    collection: "rooms",
    hideFromNav: true,
    path: "/rooms",
    icon: DoorClosed,
    group: "objects",
    labelKey: "module.rooms",
    singularKey: "module.rooms.singular",
  },
  {
    key: "assets",
    collection: "assets",
    path: "/assets",
    icon: Boxes,
    group: "technics",
    labelKey: "module.assets",
    singularKey: "module.assets.singular",
  },
  {
    key: "documents",
    collection: "documents",
    path: "/documents",
    icon: Files,
    group: "documents",
    labelKey: "module.documents",
    singularKey: "module.documents.singular",
  },
  {
    key: "energy",
    collection: "energy",
    path: "/energy",
    icon: Gauge,
    group: "energy",
    labelKey: "module.energy",
    singularKey: "module.energy.singular",
  },
  {
    key: "solarplants",
    collection: "solarplants",
    path: "/solar",
    icon: Sun,
    group: "energy",
    labelKey: "module.solarplants",
    singularKey: "module.solarplants.singular",
  },
  {
    key: "solaryields",
    collection: "solaryields",
    path: "/solar/yields",
    icon: SunMedium,
    group: "energy",
    labelKey: "module.solaryields",
    singularKey: "module.solaryields.singular",
  },
  {
    key: "keys",
    collection: "keys",
    path: "/keys",
    icon: KeyRound,
    group: "operations",
    labelKey: "module.keys",
    singularKey: "module.keys.singular",
  },
  {
    key: "inventory",
    collection: "inventory",
    path: "/inventory",
    icon: Boxes,
    group: "operations",
    labelKey: "module.inventory",
    singularKey: "module.inventory.singular",
  },
  {
    key: "tools",
    collection: "tools",
    path: "/tools",
    icon: Wrench,
    group: "operations",
    hideFromNav: true,
    labelKey: "module.tools",
    singularKey: "module.tools.singular",
  },
  {
    key: "visitors",
    collection: "visitors",
    path: "/visitors",
    icon: Users,
    group: "operations",
    labelKey: "module.visitors",
    singularKey: "module.visitors.singular",
  },
  {
    key: "parking",
    collection: "parking",
    path: "/parking",
    icon: MapPin,
    group: "outdoor",
    labelKey: "module.parking",
    singularKey: "module.parking.singular",
  },
  {
    key: "waste",
    collection: "waste",
    path: "/waste",
    icon: Trash2,
    group: "operations",
    labelKey: "module.waste",
    singularKey: "module.waste.singular",
  },
  {
    key: "vehicles",
    collection: "vehicles",
    path: "/vehicles",
    icon: Truck,
    group: "operations",
    labelKey: "module.vehicles",
    singularKey: "module.vehicles.singular",
  },
  {
    key: "stock",
    collection: "stock",
    path: "/stock",
    icon: PackageSearch,
    group: "operations",
    labelKey: "module.stock",
    singularKey: "module.stock.singular",
  },
  {
    key: "hazards",
    collection: "hazards",
    path: "/hazards",
    icon: ShieldAlert,
    group: "operations",
    labelKey: "module.hazards",
    singularKey: "module.hazards.singular",
  },
  {
    key: "outdoorAreas",
    collection: "outdoorAreas",
    path: "/outdoor-areas",
    icon: Trees,
    group: "outdoor",
    labelKey: "module.outdoorAreas",
    singularKey: "module.outdoorAreas.singular",
  },
  {
    key: "contracts",
    collection: "contracts",
    path: "/contracts",
    icon: FileSignature,
    group: "documents",
    labelKey: "module.contracts",
    singularKey: "module.contracts.singular",
  },
  {
    key: "orders",
    collection: "orders",
    path: "/orders",
    icon: ClipboardList,
    group: "work",
    labelKey: "module.orders",
    singularKey: "module.orders.singular",
  },
  {
    key: "workTimes",
    path: "/work-time",
    icon: Clock3,
    group: "work",
    labelKey: "quickWorkTime.title",
    singularKey: "quickWorkTime.title",
  },
  {
    key: "maintenances",
    collection: "maintenances",
    path: "/maintenances",
    icon: Wrench,
    group: "technics",
    labelKey: "module.maintenances",
    singularKey: "module.maintenances.singular",
  },
  {
    key: "legionella",
    collection: "legionella",
    path: "/legionella",
    icon: Droplets,
    group: "technics",
    labelKey: "module.legionella",
    singularKey: "module.legionella.singular",
    hideFromNav: true,
  },
  {
    key: "rcd",
    collection: "rcd",
    path: "/rcd",
    icon: Zap,
    group: "energy",
    labelKey: "module.rcd",
    singularKey: "module.rcd.singular",
  },
  {
    key: "inspections",
    collection: "inspections",
    path: "/inspections",
    icon: ClipboardCheck,
    group: "technics",
    labelKey: "module.inspections",
    singularKey: "module.inspections.singular",
  },
  {
    key: "playgroundchecks",
    collection: "playgroundchecks",
    path: "/playgrounds",
    icon: ToyBrick,
    group: "outdoor",
    labelKey: "module.playgroundchecks",
    singularKey: "module.playgroundchecks.singular",
  },
  {
    key: "winterchecks",
    collection: "winterchecks",
    path: "/winterdienst",
    icon: Snowflake,
    group: "outdoor",
    labelKey: "module.winterchecks",
    singularKey: "module.winterchecks.singular",
  },
  {
    key: "firechecks",
    collection: "firechecks",
    path: "/firesafety",
    icon: FlameKindling,
    group: "technics",
    labelKey: "module.firechecks",
    singularKey: "module.firechecks.singular",
  },
  {
    key: "tickets",
    collection: "tickets",
    path: "/tickets",
    icon: Headset,
    group: "work",
    hideFromNav: true,
    labelKey: "module.tickets",
    singularKey: "module.tickets.singular",
  },
  {
    key: "oncall",
    path: "/oncall",
    icon: Siren,
    group: "oncall",
    labelKey: "module.oncall",
    singularKey: "module.oncall",
  },
  {
    key: "oncallperiods",
    collection: "oncallperiods",
    path: "/oncall/plan",
    icon: CalendarClock,
    group: "oncall",
    labelKey: "module.oncallperiods",
    singularKey: "module.oncallperiods.singular",
  },
  {
    key: "oncallincidents",
    collection: "oncallincidents",
    path: "/oncall/incidents",
    icon: MessageSquareWarning,
    group: "oncall",
    labelKey: "module.oncallincidents",
    singularKey: "module.oncallincidents.singular",
  },
  {
    key: "damages",
    collection: "damages",
    path: "/damages",
    icon: ShieldAlert,
    group: "technics",
    labelKey: "module.damages",
    singularKey: "module.damages.singular",
  },
  {
    key: "reports",
    collection: "reports",
    path: "/reports",
    icon: FileText,
    group: "admin",
    labelKey: "module.reports",
    singularKey: "module.reports.singular",
  },
  {
    key: "quotes",
    collection: "quotes",
    path: "/quotes",
    icon: FileSpreadsheet,
    group: "documents",
    labelKey: "module.quotes",
    singularKey: "module.quotes.singular",
  },
  {
    key: "invoices",
    collection: "invoices",
    path: "/invoices",
    icon: Receipt,
    group: "admin",
    labelKey: "module.invoices",
    singularKey: "module.invoices.singular",
  },
  {
    key: "cleaning",
    path: "/cleaning",
    icon: SprayCan,
    group: "cleaning",
    labelKey: "module.cleaning",
    singularKey: "module.cleaning",
  },
  {
    key: "cleaningtasks",
    collection: "cleaningtasks",
    path: "/cleaning/tasks",
    icon: ListChecks,
    group: "cleaning",
    labelKey: "module.cleaningtasks",
    singularKey: "module.cleaningtasks.singular",
  },
  {
    key: "cleaningplans",
    collection: "cleaningplans",
    path: "/cleaning/plans",
    icon: CalendarClock,
    group: "cleaning",
    labelKey: "module.cleaningplans",
    singularKey: "module.cleaningplans.singular",
  },
  {
    key: "cleaningareas",
    collection: "cleaningareas",
    path: "/cleaning/areas",
    icon: Brush,
    group: "cleaning",
    labelKey: "module.cleaningareas",
    singularKey: "module.cleaningareas.singular",
  },
  {
    key: "cleaners",
    collection: "cleaners",
    path: "/cleaning/staff",
    icon: Users,
    group: "cleaning",
    labelKey: "module.cleaners",
    singularKey: "module.cleaners.singular",
  },
  {
    key: "cleaningchecks",
    collection: "cleaningchecks",
    path: "/cleaning/checks",
    icon: ClipboardCheck,
    group: "cleaning",
    labelKey: "module.cleaningchecks",
    singularKey: "module.cleaningchecks.singular",
  },
  {
    key: "cleaningcomplaints",
    collection: "cleaningcomplaints",
    path: "/cleaning/complaints",
    icon: MessageSquareWarning,
    group: "cleaning",
    labelKey: "module.cleaningcomplaints",
    singularKey: "module.cleaningcomplaints.singular",
  },
  {
    key: "analytics",
    path: "/analytics",
    icon: FileSpreadsheet,
    group: "analytics",
    labelKey: "module.analytics",
    singularKey: "module.analytics",
  },
  {
    key: "audit",
    path: "/audit",
    icon: ClipboardCheck,
    group: "analytics",
    labelKey: "module.audit",
    singularKey: "module.audit",
  },
  {
    key: "walkthrough",
    path: "/walkthrough",
    icon: ClipboardList,
    group: "technics",
    labelKey: "module.walkthrough",
    singularKey: "module.walkthrough",
    hideFromNav: true,
  },
  {
    key: "handover",
    path: "/handover",
    icon: ClipboardList,
    group: "work",
    labelKey: "module.handover",
    singularKey: "module.handover",
  },
  {
    key: "portal",
    path: "/portal",
    icon: Handshake,
    group: "operations",
    labelKey: "module.portal",
    singularKey: "module.portal",
  },
  {
    key: "users",
    collection: "users",
    path: "/users",
    icon: UserCog,
    group: "users",
    labelKey: "module.users",
    singularKey: "module.users.singular",
  },
  {
    key: "activities",
    collection: "activities",
    path: "/activities",
    icon: ShieldCheck,
    group: "admin",
    labelKey: "module.activities",
    singularKey: "module.activities.singular",
  },
  {
    key: "microsoft",
    path: "/microsoft",
    icon: MailPlus,
    group: "admin",
    hideFromNav: true,
    labelKey: "module.microsoft",
    singularKey: "module.microsoft",
  },
  {
    key: "trash",
    path: "/trash",
    icon: Trash2,
    group: "system",
    labelKey: "module.trash",
    singularKey: "module.trash",
  },
  {
    key: "help",
    path: "/help",
    icon: LifeBuoy,
    group: "system",
    labelKey: "module.help",
    singularKey: "module.help",
  },
  {
    key: "settings",
    path: "/settings",
    icon: Settings,
    group: "admin",
    labelKey: "module.settings",
    singularKey: "module.settings",
  },
];

export interface NavGroupDefinition {
  key: NavGroup;
  labelKey: TranslationKey;
  icon: LucideIcon;
  /** Steht ohne Ordner direkt in der Navigation. */
  flat?: boolean;
}

export const NAV_GROUPS: NavGroupDefinition[] = [
  {
    key: "overview",
    labelKey: "nav.overview",
    icon: LayoutDashboard,
    flat: true,
  },
  { key: "objects", labelKey: "nav.objects", icon: Building2 },
  { key: "technics", labelKey: "nav.technics", icon: Wrench },
  { key: "work", labelKey: "nav.work", icon: ClipboardList },
  { key: "oncall", labelKey: "module.oncall", icon: Siren },
  { key: "cleaning", labelKey: "nav.cleaning", icon: SprayCan },
  /** Steht als eigener Menuepunkt ohne Ordner direkt unter Reinigung. */
  { key: "outdoor", labelKey: "module.outdoorAreas", icon: Trees },
  { key: "energy", labelKey: "nav.energy", icon: Gauge },
  { key: "operations", labelKey: "nav.operations", icon: PackageSearch },
  { key: "documents", labelKey: "nav.documents", icon: Files },
  { key: "analytics", labelKey: "nav.analytics", icon: FileSpreadsheet },
  { key: "users", labelKey: "nav.users", icon: UserCog },
  { key: "admin", labelKey: "nav.admin", icon: Settings },
  { key: "system", labelKey: "nav.system", icon: LifeBuoy, flat: true },
];

/** Ordner, in dem die aufgerufene Seite liegt - fuer das automatische Aufklappen. */
export const groupOfPath = (pathname: string): NavGroup | undefined =>
  MODULES.filter(
    (module) =>
      pathname === module.path || pathname.startsWith(`${module.path}/`),
  ).sort((a, b) => b.path.length - a.path.length)[0]?.group;

/** Vier Module in der Telefonnavigation; alles Weitere liegt unter «Mehr». */
export const MOBILE_NAV_KEYS: ModuleKey[] = [
  "dashboard",
  "damages",
  "orders",
  "calendar",
];

export const moduleByKey = (key: ModuleKey): ModuleDefinition => {
  const found = MODULES.find((module) => module.key === key);
  if (!found) throw new Error(`Unbekanntes Modul: ${key}`);
  return found;
};

export const moduleByCollection = (
  collection: CollectionKey,
): ModuleDefinition =>
  collection === "privateNotes" || collection === "privateFiles"
    ? moduleByKey("myArea")
    : moduleByKey(collection);
