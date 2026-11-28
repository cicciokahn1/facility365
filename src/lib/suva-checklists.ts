/**
 * Vorlagen aus der SUVA-Checkliste als fertige Pruefpaennen.
 *
 * Die Leiterkontrolle enthaelt die 21 Fragen der offiziellen SUVA-
 * Checkliste 67028.d «Tragbare Leitern und Tritte» wortgetreu.
 * Die Spielplatzkontrolle folgt den Kontrollstufen der SN EN 1176-7,
 * welche die SUVA-Praxis fuer Pausen- und Spielplaetze vorsieht.
 * Die Punkte sind Woerterbuch-Schluessel und werden in der App-Sprache
 * angezeigt; eigene Punkte lassen sich ergaenzen oder entfernen.
 */
import { ChecklistItem } from "@/lib/types";
import { newId } from "@/lib/utils/id";

/** SUVA 67028.d – Wochenkontrolle des Spielplatzes (Sichtkontrolle). */
const PLAYGROUND_VISUAL = [
  "suva.pgv.cleanliness",
  "suva.pgv.foreignBodies",
  "suva.pgv.surface",
  "suva.pgv.foundations",
  "suva.pgv.hazards",
  "suva.pgv.fence",
  "suva.pgv.vegetation",
  "suva.pgv.drainage",
  "suva.pgv.equipment",
  "suva.pgv.signage",
];

/** SUVA/EN 1176-7 – Quartalskontrolle (Funktionskontrolle). */
const PLAYGROUND_FUNCTIONAL = [
  "suva.pgf.stability",
  "suva.pgf.wear",
  "suva.pgf.foundations",
  "suva.pgf.surface",
  "suva.pgf.movingParts",
  "suva.pgf.fasteners",
  "suva.pgf.entrapment",
  "suva.pgf.edges",
  "suva.pgf.distances",
  "suva.pgf.access",
  "suva.pgf.ropes",
  "suva.pgf.surfacing",
  "suva.pgf.seats",
  "suva.pgf.fence",
  "suva.pgf.vegetation",
];

/** SUVA/EN 1176-7 – Jahreskontrolle (Hauptkontrolle). */
const PLAYGROUND_PERIODIC = [
  "suva.pgp.stability",
  "suva.pgp.wear",
  "suva.pgp.foundations",
  "suva.pgp.corrosion",
  "suva.pgp.surface",
  "suva.pgp.entrapment",
  "suva.pgp.maintenance",
  "suva.pgp.signage",
  "suva.pgp.certificates",
  "suva.pgp.norm",
];

/** SUVA-Checkliste 67028.d «Tragbare Leitern und Tritte», 21 Fragen. */
const LADDER = [
  "suva.ladder.q1",
  "suva.ladder.q2",
  "suva.ladder.q3",
  "suva.ladder.q4",
  "suva.ladder.q5",
  "suva.ladder.q6",
  "suva.ladder.q7",
  "suva.ladder.q8",
  "suva.ladder.q9",
  "suva.ladder.q10",
  "suva.ladder.q11",
  "suva.ladder.q12",
  "suva.ladder.q13",
  "suva.ladder.q14",
  "suva.ladder.q15",
  "suva.ladder.q16",
  "suva.ladder.q17",
  "suva.ladder.q18",
  "suva.ladder.q19",
  "suva.ladder.q20",
  "suva.ladder.q21",
];

const EMERGENCY_LIGHT = [
  "suva.emlight.function",
  "suva.emlight.signage",
  "suva.emlight.battery",
  "suva.emlight.test",
  "suva.emlight.undamaged",
  "suva.emlight.visible",
  "suva.emlight.illuminance",
  "suva.emlight.wiring",
  "suva.emlight.switches",
  "suva.emlight.lastCheck",
  "suva.emlight.defects",
  "suva.emlight.protocol",
];

const ESCAPE_ROUTE = [
  "suva.escape.free",
  "suva.escape.doors",
  "suva.escape.signage",
  "suva.escape.light",
  "suva.escape.exits",
  "suva.escape.width",
  "suva.escape.marking",
  "suva.escape.locked",
  "suva.escape.storage",
  "suva.escape.stairs",
  "suva.escape.plans",
  "suva.escape.assembly",
  "suva.escape.doorHardware",
  "suva.escape.protocol",
];

const ELEVATOR = [
  "suva.elev.alarm",
  "suva.elev.doors",
  "suva.elev.light",
  "suva.elev.protocol",
  "suva.elev.approval",
  "suva.elev.shaft",
  "suva.elev.level",
  "suva.elev.safeties",
  "suva.elev.machineRoom",
  "suva.elev.overload",
  "suva.elev.landing",
  "suva.elev.signage",
];

/** SUVA-Brandschutzkontrolle im Gebaeude – vollstaendige Abhak-Liste. */
const FIRE = [
  "suva.fire.extinguisher",
  "suva.fire.access",
  "suva.fire.tagged",
  "suva.fire.hydrant",
  "suva.fire.alarm",
  "suva.fire.detector",
  "suva.fire.escapeRoutes",
  "suva.fire.doors",
  "suva.fire.signage",
  "suva.fire.lighting",
  "suva.fire.assembly",
  "suva.fire.storage",
  "suva.fire.electrical",
  "suva.fire.blanket",
  "suva.fire.drill",
  "suva.fire.documents",
];

const EMERGENCY_EQUIPMENT = [
  "suva.eme.aed",
  "suva.eme.consumables",
  "suva.eme.eyewash",
  "suva.eme.kit",
  "suva.eme.access",
  "suva.eme.signage",
  "suva.eme.stretcher",
  "suva.eme.blanket",
  "suva.eme.emergencyPlan",
  "suva.eme.numbers",
  "suva.eme.training",
  "suva.eme.inspection",
];

const SAFETY = [
  "suva.safety.ppe",
  "suva.safety.hazards",
  "suva.safety.cleanliness",
  "suva.safety.floors",
  "suva.safety.stairs",
  "suva.safety.lighting",
  "suva.safety.doors",
  "suva.safety.electric",
  "suva.safety.chemicals",
  "suva.safety.machines",
  "suva.safety.workplaces",
  "suva.safety.signs",
  "suva.safety.instructions",
  "suva.safety.firstaid",
  "suva.safety.waste",
  "suva.safety.protocol",
];



/** SUVA-Feuerloescher-Kontrolle. */
const FIRE_EXTINGUISHER = [
  "suva.fex.present",
  "suva.fex.type",
  "suva.fex.pressure",
  "suva.fex.tagged",
  "suva.fex.access",
  "suva.fex.signage",
  "suva.fex.mounted",
  "suva.fex.seal",
  "suva.fex.hose",
  "suva.fex.corrosion",
];

/** SUVA-Brandschutz-Alarmierung. */
const FIRE_ALARM = [
  "suva.fal.panel",
  "suva.fal.detectors",
  "suva.fal.buttons",
  "suva.fal.zones",
  "suva.fal.battery",
  "suva.fal.fault",
  "suva.fal.test",
  "suva.fal.protocol",
];

/** SUVA-Notausgaenge und Evakuierungswege. */
const EMERGENCY_EXIT = [
  "suva.fee.free",
  "suva.fee.opens",
  "suva.fee.hardware",
  "suva.fee.signage",
  "suva.fee.lighting",
  "suva.fee.storage",
  "suva.fee.plans",
];

/** SUVA-Brand- und Rauchtueren. */
const FIRE_DOOR = [
  "suva.fdo.closing",
  "suva.fdo.seals",
  "suva.fdo.wedges",
  "suva.fdo.hardware",
  "suva.fdo.damage",
  "suva.fdo.label",
];

/** SUVA-Rauch- und Waermeabzug. */
const SMOKE_EXTRACTION = [
  "suva.fse.openings",
  "suva.fse.controls",
  "suva.fse.fans",
  "suva.fse.dampers",
  "suva.fse.test",
  "suva.fse.service",
];

/** SUVA-Loeschwasser und Hydranten. */
const EXTINGUISHING_WATER = [
  "suva.few.access",
  "suva.few.caps",
  "suva.few.reel",
  "suva.few.pressure",
  "suva.few.marking",
  "suva.few.frost",
];

/** SUVA-Sicherheitsbeschilderung. */
const FIRE_SIGNAGE = [
  "suva.fsi.escape",
  "suva.fsi.extinguisher",
  "suva.fsi.assembly",
  "suva.fsi.plans",
  "suva.fsi.numbers",
  "suva.fsi.complete",
];

/** SUVA-Feuerungskontrolle. */
const FIRING = [
  "suva.ffi.chimney",
  "suva.ffi.air",
  "suva.ffi.fuel",
  "suva.ffi.safety",
  "suva.ffi.flue",
  "suva.ffi.service",
  "suva.ffi.codetector",
  "suva.ffi.manual",
  "suva.ffi.leaks",
  "suva.ffi.valves",
];

/** Augendusche nach SUVA. */
const EYEWASH = [
  "suva.eye.access",
  "suva.eye.signage",
  "suva.eye.flow",
  "suva.eye.both",
  "suva.eye.tagged",
  "suva.eye.temperature",
];

/** Notfall / Defibrillator nach SUVA. */
const EMERGENCY_DEFI = [
  "suva.defi.present",
  "suva.defi.signage",
  "suva.defi.battery",
  "suva.defi.electrodes",
  "suva.defi.firstaid",
  "suva.defi.numbers",
  "suva.defi.access",
];

/** Persoenliche Schutzausruestung. */
const PSA = [
  "suva.psa.complete",
  "suva.psa.condition",
  "suva.psa.checked",
  "suva.psa.helmets",
  "suva.psa.gloves",
  "suva.psa.hearing",
  "suva.psa.shoes",
];

/** Legionellenkontrolle. */
const LEGIONELLA = [
  "suva.leg.hot",
  "suva.leg.cold",
  "suva.leg.flush",
  "suva.leg.sample",
  "suva.leg.dead",
  "suva.leg.protocol",
];

/** Technische Anlagenkontrolle – generische Pruefpunkte je Anlage
    (z. B. Asche leeren, Brenner reinigen, Pellets bestellen ergaenzen). */
const ASSET = [
  "suva.asset.visual",
  "suva.asset.operation",
  "suva.asset.cleaning",
  "suva.asset.consumables",
  "suva.asset.safety",
  "suva.asset.leaks",
  "suva.asset.noise",
  "suva.asset.defects",
];

/** Heizung (Pellets, Oel, Gas, Waermepumpe). */
const ASSET_HEATING = [
  "suva.heat.ash",
  "suva.heat.burner",
  "suva.heat.fuel",
  "suva.heat.pressure",
  "suva.heat.leaks",
  "suva.heat.flue",
  "suva.heat.safety",
  "suva.heat.defects",
];

/** Lueftung und Klimaanlage. */
const ASSET_VENTILATION = [
  "suva.vent.filter",
  "suva.vent.ducts",
  "suva.vent.fan",
  "suva.vent.condensate",
  "suva.vent.noise",
  "suva.vent.operation",
  "suva.vent.defects",
];

/** Klimaanlage / Kuehlgeraet. */
const ASSET_CLIMATE = [
  "suva.vent.filter",
  "suva.vent.condensate",
  "suva.clim.refrigerant",
  "suva.clim.operation",
  "suva.asset.visual",
  "suva.asset.defects",
];

/** Sanitaer / Wasser. */
const ASSET_PLUMBING = [
  "suva.plum.leaks",
  "suva.plum.drips",
  "suva.plum.pressure",
  "suva.plum.corrosion",
  "suva.plum.defects",
];

/** Elektroanlage. */
const ASSET_ELECTRICAL = [
  "suva.elec.connections",
  "suva.elec.marks",
  "suva.elec.operation",
  "suva.elec.defects",
];

/** Lift / Aufzug. */
const ASSET_ELEVATOR = [
  "suva.lift.emergency",
  "suva.lift.door",
  "suva.lift.light",
  "suva.lift.ride",
  "suva.lift.certificate",
  "suva.lift.defects",
];

/** Sicherheitstechnik (Alarm, Zutritt, Kamera). */
const ASSET_SECURITY = [
  "suva.sec.sensors",
  "suva.sec.alarm",
  "suva.sec.battery",
  "suva.sec.function",
  "suva.sec.defects",
];

/** Brandmeldeanlage. */
const ASSET_FIREALARM = [
  "suva.fa.detectors",
  "suva.fa.buttons",
  "suva.fa.alarmtest",
  "suva.fa.defects",
];

/** Gebaeudeautomation. */
const ASSET_AUTOMATION = [
  "suva.auto.sensors",
  "suva.auto.program",
  "suva.auto.function",
  "suva.auto.defects",
];

/** Heizung – Pellets. */
const ASSET_HEATING_PELLET = [
  "suva.pellet.ash",
  "suva.pellet.burner",
  "suva.pellet.store",
  "suva.pellet.auger",
  "suva.pellet.ignition",
  "suva.pellet.flue",
  "suva.heat.safety",
  "suva.heat.defects",
];

/** Heizung – Gas. */
const ASSET_HEATING_GAS = [
  "suva.gas.burner",
  "suva.gas.ignition",
  "suva.gas.tight",
  "suva.gas.flue",
  "suva.gas.pressure",
  "suva.heat.safety",
  "suva.heat.defects",
];

/** Heizung – Oel. */
const ASSET_HEATING_OIL = [
  "suva.oil.burner",
  "suva.oil.filter",
  "suva.oil.tank",
  "suva.oil.leaks",
  "suva.oil.flue",
  "suva.heat.safety",
  "suva.heat.defects",
];

/** Heizung – Fernwaerme. */
const ASSET_HEATING_DISTRICT = [
  "suva.dh.station",
  "suva.dh.heatex",
  "suva.dh.control",
  "suva.dh.temp",
  "suva.dh.meter",
  "suva.dh.leaks",
  "suva.heat.defects",
];

/** Heizung – Waermepumpe. */
const ASSET_HEATING_HEATPUMP = [
  "suva.hp.evaporator",
  "suva.hp.refrigerant",
  "suva.hp.mode",
  "suva.hp.defrost",
  "suva.hp.condensate",
  "suva.hp.noise",
  "suva.heat.defects",
];

/** Lueftung – Komfortlueftung/KWL. */
const ASSET_VENTILATION_KWL = [
  "suva.kwl.filters",
  "suva.kwl.heatex",
  "suva.kwl.fans",
  "suva.kwl.condensate",
  "suva.kwl.bypass",
  "suva.vent.defects",
];

/** Lueftung – Abluft/Dunstabzug. */
const ASSET_VENTILATION_EXHAUST = [
  "suva.exh.grille",
  "suva.exh.fan",
  "suva.exh.airflow",
  "suva.exh.clean",
  "suva.vent.defects",
];

/** Sanitaer – Warmwasser/Boiler. */
const ASSET_PLUMBING_HOTWATER = [
  "suva.hw.temp",
  "suva.hw.valve",
  "suva.hw.leaks",
  "suva.hw.defects",
];

const CHECKLISTS: Partial<
  Record<
    "playgroundchecks" | "inspections" | "firechecks",
    Record<string, string[]>
  >
> = {
  firechecks: {
    extinguisher: FIRE_EXTINGUISHER,
    alarm: FIRE_ALARM,
    escapeRoute: ESCAPE_ROUTE,
    emergencyExit: EMERGENCY_EXIT,
    fireDoor: FIRE_DOOR,
    smokeExtraction: SMOKE_EXTRACTION,
    extinguishingWater: EXTINGUISHING_WATER,
    signage: FIRE_SIGNAGE,
    firing: FIRING,
    custom: FIRE,
  },
  playgroundchecks: {
    visual: PLAYGROUND_VISUAL,
    functional: PLAYGROUND_FUNCTIONAL,
    periodic: PLAYGROUND_PERIODIC,
  },
  inspections: {
    emergencyLight: EMERGENCY_LIGHT,
    elevator: ELEVATOR,
    ladder: LADDER,
    eyewash: EYEWASH,
    emergency: EMERGENCY_DEFI,
    psa: PSA,
    legionella: LEGIONELLA,
    escapeRoute: ESCAPE_ROUTE,
    asset: ASSET,
  },
};

/** Stichwort-Match auf Name, Modell und Hersteller der Anlage. */
const matches = (text: string, words: string[]): boolean =>
  words.some((word) => text.includes(word));

/** Anlagenarten mit eigener Checkliste (Schluessel = Auswahl im Formular). */
export const ASSET_CHECKLIST_KINDS = {
  heatingPellet: ASSET_HEATING_PELLET,
  heatingGas: ASSET_HEATING_GAS,
  heatingOil: ASSET_HEATING_OIL,
  heatingHeatpump: ASSET_HEATING_HEATPUMP,
  heatingDistrict: ASSET_HEATING_DISTRICT,
  heating: ASSET_HEATING,
  ventilationKwl: ASSET_VENTILATION_KWL,
  ventilationExhaust: ASSET_VENTILATION_EXHAUST,
  ventilation: ASSET_VENTILATION,
  climate: ASSET_CLIMATE,
  plumbingHotwater: ASSET_PLUMBING_HOTWATER,
  plumbing: ASSET_PLUMBING,
  electrical: ASSET_ELECTRICAL,
  elevator: ASSET_ELEVATOR,
  security: ASSET_SECURITY,
  fireAlarm: ASSET_FIREALARM,
  automation: ASSET_AUTOMATION,
  generic: ASSET,
} as const;

export type AssetChecklistKind = keyof typeof ASSET_CHECKLIST_KINDS;

/** Checkliste zur gewaehlten Anlagenart. */
export const assetKindChecklist = (kind: string): ChecklistItem[] =>
  (ASSET_CHECKLIST_KINDS[kind as AssetChecklistKind] ?? ASSET).map((key) => ({
    id: newId("chk"),
    text: key,
    done: false,
  }));

/** Anlagenart aus dem Anlagedatensatz bestimmen (Kategorie + Stichworte). */
/** Kategorie der Anlage auf die interne Art abbilden - die Kategorien sind
    in den Daten deutsch ('Heizung', 'Lüftung', ...), die internen
    Schluessel englisch. */
const CATEGORY_KIND: Record<string, string> = {
  heizung: "heating",
  heating: "heating",
  wärmeerzeuger: "heating",
  waermeerzeuger: "heating",
  lüftung: "ventilation",
  lueftung: "ventilation",
  ventilation: "ventilation",
  klima: "climate",
  klimaanlage: "climate",
  climate: "climate",
  sanitär: "plumbing",
  sanitaer: "plumbing",
  plumbing: "plumbing",
  elektro: "electrical",
  electrical: "electrical",
  aufzug: "elevator",
  lift: "elevator",
  elevator: "elevator",
  sicherheit: "security",
  sicherheitstechnik: "security",
  security: "security",
  brandmeldeanlage: "fireAlarm",
  brandmelde: "fireAlarm",
  firealarm: "fireAlarm",
  automation: "automation",
  gebäudeautomation: "automation",
  gebaeudeautomation: "automation",
};

export const assetChecklistKind = (asset: {
  category?: string;
  name?: string;
  model?: string;
  manufacturer?: string;
}): AssetChecklistKind => {
  const rawCategory = (asset.category ?? "").toLowerCase();
  const category = CATEGORY_KIND[rawCategory] ?? rawCategory;
  const text =
    `${asset.name ?? ""} ${asset.model ?? ""} ${asset.manufacturer ?? ""} ${rawCategory}`.toLowerCase();
  if (category === "heating") {
    if (matches(text, ["pellet", "holz", "schnitzel", "hackgut"])) return "heatingPellet";
    if (matches(text, ["wärmepumpe", "waermepumpe", "heatpump", "sole", "luft-wasser"]))
      return "heatingHeatpump";
    if (matches(text, ["fernwärme", "fernwaerme", "district", "nahwärme", "nahwaerme"]))
      return "heatingDistrict";
    if (matches(text, ["öl", "oel", "oil", "heizöl", "heizoel"])) return "heatingOil";
    if (matches(text, ["gas", "erdgas", "brennwert"])) return "heatingGas";
    return "heating";
  }
  if (category === "ventilation") {
    if (matches(text, ["kwl", "komfort", "wohnungslüft", "wohnungslueft", "raumluft"]))
      return "ventilationKwl";
    if (matches(text, ["abluft", "dunst", "badlüft", "badlueft", "wc-lüft", "wc-lueft"]))
      return "ventilationExhaust";
    return "ventilation";
  }
  if (category === "plumbing") {
    if (matches(text, ["boiler", "warmwasser", "durchlauf", "speicher"]))
      return "plumbingHotwater";
    return "plumbing";
  }
  return (Object.keys(ASSET_CHECKLIST_KINDS).includes(category)
    ? category
    : "generic") as AssetChecklistKind;
};

/** Checkliste einer Anlage fuer die technische Anlagenkontrolle. */
export const assetChecklist = (asset: {
  category?: string;
  name?: string;
  model?: string;
  manufacturer?: string;
}): ChecklistItem[] => assetKindChecklist(assetChecklistKind(asset));


/** Vorlage je Kontrollart; leer, wenn keine Vorlage existiert. */
export const suvaChecklist = (
  collection: "playgroundchecks" | "inspections" | "firechecks",
  type: string,
): ChecklistItem[] => {
  const keys = CHECKLISTS[collection]?.[type] ?? [];
  return keys.map((key) => ({ id: newId("chk"), text: key, done: false }));
};
