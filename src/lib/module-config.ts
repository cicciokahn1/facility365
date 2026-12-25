/**
 * Beschreibung aller Datenmodule.
 *
 * Jedes Modul besteht aus denselben Bausteinen: Titel, Status, Felder und
 * Suchtext. Uebersicht, Formular und Detailansicht werden daraus erzeugt.
 */
import type { TranslationKey } from "@/lib/i18n/dictionary";
import {
  ACTIVE_OPTIONS,
  ASSET_CATEGORY_OPTIONS,
  ASSET_CONDITION_STATUS_OPTIONS,
  ASSET_CRITICALITY_OPTIONS,
  ASSET_LIFECYCLE_OPTIONS,
  ASSET_STATUS_OPTIONS,
  RENEWAL_YEAR_OPTIONS,
  CLEANER_ROLE_OPTIONS,
  CLEANING_AREA_TYPE_OPTIONS,
  CLEANING_CHECK_RESULT_OPTIONS,
  CLEANING_COMPLAINT_STATUS_OPTIONS,
  CLEANING_INTERVAL_OPTIONS,
  CLEANING_PLAN_STATUS_OPTIONS,
  CONDITION_RATING_OPTIONS,
  CLEANING_TASK_STATUS_OPTIONS,
  CUSTOMER_TYPE_OPTIONS,
  DAMAGE_STATUS_OPTIONS,
  DOCUMENT_CATEGORY_OPTIONS,
  ENERGY_KNOWN_UNITS,
  ENERGY_TYPE_OPTIONS,
  ENERGY_UNITS,
  ENERGY_UNIT_SUGGESTIONS,
  FieldDef,
  FormValues,
  INTERVAL_OPTIONS,
  CONTRACT_STATUS_OPTIONS,
  CONTRACT_TYPE_OPTIONS,
  INVOICE_CATEGORY_OPTIONS,
  INVOICE_STATUS_OPTIONS,
  KEY_STATUS_OPTIONS,
  NOTICE_PERIOD_OPTIONS,
  LEGIONELLA_RESULT_OPTIONS,
  MAINTENANCE_STATUS_OPTIONS,
  ORDER_STATUS_OPTIONS,
  PRIORITY_OPTIONS,
  PROPERTY_STATUS_OPTIONS,
  QUOTE_STATUS_OPTIONS,
  CONDITION_OPTIONS,
  ASSET_KIND_OPTIONS,
  INSPECTION_TYPE_OPTIONS,
  INVENTORY_CATEGORY_OPTIONS,
  VEHICLE_STATUS_OPTIONS,
  VEHICLE_SERVICE_OPTIONS,
  VISITOR_STATUS_OPTIONS,
  PARKING_STATUS_OPTIONS,
  BUDGET_CATEGORY_OPTIONS,
  BUDGET_STATUS_OPTIONS,
  PEST_STATUS_OPTIONS,
  PEST_TYPE_OPTIONS,
  ABSENCE_TYPE_OPTIONS,
  ABSENCE_STATUS_OPTIONS,
  WARRANTY_TYPE_OPTIONS,
  TRAINING_KIND_OPTIONS,
  METER_TYPE_OPTIONS,
  METER_UNIT_OPTIONS,
  METER_UNIT_BY_TYPE,
  WASTE_STATUS_OPTIONS,
  WASTE_TYPE_OPTIONS,
  RCD_RESULT_OPTIONS,
  USER_ROLE_OPTIONS,
  USER_STATUS_OPTIONS,
  RCD_STATUS_OPTIONS,
  SIA416_AREA_OPTIONS,
  DIN277_AREA_OPTIONS,
  ONCALL_INCIDENT_STATUS_OPTIONS,
  ONCALL_ORIGIN_OPTIONS,
  ONCALL_URGENCY_OPTIONS,
  REPORT_STATUS_OPTIONS,
  REPORT_TYPE_OPTIONS,
  SelectOption,
  SOLAR_STATUS_OPTIONS,
  PLAYGROUND_CONDITION_OPTIONS,
  PLAYGROUND_TYPE_OPTIONS,
  FIRE_CONDITION_OPTIONS,
  FIRE_TYPE_OPTIONS,
  FIRING_FUEL_OPTIONS,
  FIRING_SCOPE_OPTIONS,
  APPOINTMENT_REPEAT_OPTIONS,
  APPOINTMENT_STATUS_OPTIONS,
  APPOINTMENT_TYPE_OPTIONS,
  SOURCE_CATEGORY_OPTIONS,
  TICKET_CATEGORY_OPTIONS,
  TICKET_STATUS_OPTIONS,
  SOURCE_RATING_OPTIONS,
  SUPPLIER_CATEGORY_OPTIONS,
  HAZARD_STATUS_OPTIONS,
  OUTDOOR_AREA_STATUS_OPTIONS,
  OUTDOOR_AREA_TYPE_OPTIONS,
  WINTER_KIND_OPTIONS,
  asString,
} from "@/lib/schema";
import { INTERVAL_MONTHS, nextControlDate } from "@/lib/legionella/evaluate";
import {
  Asset,
  BaseEntity,
  CollectionKey,
  EntityOf,
  MaintenanceInterval,
} from "@/lib/types";
import { assetChecklist, assetChecklistKind, assetKindChecklist, suvaChecklist } from "@/lib/suva-checklists";

export interface ModuleConfig<K extends CollectionKey> {
  collection: K;
  /** Anzeigename eines Datensatzes, z. B. in Listen und Auswahlfeldern. */
  titleOf: (entity: EntityOf<K>) => string;
  /** Feld, das den Status fuehrt; bestimmt Farbe und Filterleiste. */
  statusField?: string;
  statusOptions?: SelectOption[];
  fields: FieldDef[];
  searchOf: (entity: EntityOf<K>) => string;
}

const text = (
  name: string,
  labelKey: TranslationKey,
  extra: Partial<FieldDef> = {},
): FieldDef => ({ kind: "text", name, labelKey, ...extra }) as FieldDef;

const customersConfig: ModuleConfig<"customers"> = {
  collection: "customers",
  titleOf: (customer) =>
    customer.type === "private"
      ? [customer.firstName, customer.name].filter(Boolean).join(" ") ||
        customer.number
      : customer.name || customer.number,
  statusField: "status",
  statusOptions: ACTIVE_OPTIONS,
  fields: [
    {
      kind: "select",
      name: "type",
      labelKey: "customer.type",
      options: CUSTOMER_TYPE_OPTIONS,
      filter: true,
    },
    {
      kind: "select",
      name: "status",
      labelKey: "common.status",
      options: ACTIVE_OPTIONS,
      filter: true,
    },
    {
      kind: "select",
      name: "conditionStatus",
      labelKey: "asset.conditionStatus",
      options: ASSET_CONDITION_STATUS_OPTIONS,
      filter: true,
    },
    {
      kind: "text",
      name: "firstName",
      labelKey: "customer.firstName",
      visibleWhen: (values) => values.type === "private",
    },
    {
      kind: "text",
      name: "name",
      labelKey: "customer.companyName",
      labelKeyOf: (values) =>
        values.type === "private"
          ? "customer.lastName"
          : "customer.companyName",
      required: true,
    },
    { kind: "address", name: "address", labelKey: "common.address", span: 2 },
    { kind: "tel", name: "phone", labelKey: "common.phone" },
    { kind: "tel", name: "mobile", labelKey: "common.mobile" },
    { kind: "email", name: "email", labelKey: "common.email" },
    text("website", "common.website"),
    { kind: "textarea", name: "notes", labelKey: "common.notes", span: 2 },
  ],
  searchOf: (customer) =>
    [
      customer.number,
      customer.name,
      customer.firstName,
      customer.email,
      customer.phone,
      customer.address.city,
    ]
      .filter(Boolean)
      .join(" "),
};

const suppliersConfig: ModuleConfig<"suppliers"> = {
  collection: "suppliers",
  titleOf: (supplier) => supplier.name || supplier.number,
  statusField: "status",
  statusOptions: ACTIVE_OPTIONS,
  fields: [
    text("name", "supplier.company", { required: true, span: 2 }),
    text("contactPerson", "supplier.contactPerson"),
    {
      kind: "select",
      name: "category",
      labelKey: "supplier.category",
      options: SUPPLIER_CATEGORY_OPTIONS,
      filter: true,
    },
    {
      kind: "select",
      name: "status",
      labelKey: "common.status",
      options: ACTIVE_OPTIONS,
      filter: true,
    },
    { kind: "address", name: "address", labelKey: "common.address", span: 2 },
    { kind: "tel", name: "phone", labelKey: "common.phone" },
    { kind: "tel", name: "mobile", labelKey: "common.mobile" },
    { kind: "email", name: "email", labelKey: "common.email" },
    text("website", "common.website"),
    { kind: "number", name: "hourlyRate", labelKey: "settings.hourlyRate" },
    { kind: "textarea", name: "services", labelKey: "supplier.services", span: 2 },
    { kind: "textarea", name: "notes", labelKey: "common.notes", span: 2 },
  ],
  searchOf: (supplier) =>
    [
      supplier.number,
      supplier.name,
      supplier.contactPerson,
      supplier.category,
      supplier.services,
      supplier.email,
      supplier.phone,
      supplier.mobile,
      supplier.website,
      supplier.address.city,
      supplier.notes,
    ]
      .filter(Boolean)
      .join(" "),
};

const sourcesConfig: ModuleConfig<"sources"> = {
  collection: "sources",
  titleOf: (source) => source.name || source.number,
  statusField: "status",
  statusOptions: ACTIVE_OPTIONS,
  fields: [
    text("name", "common.name", { required: true, span: 2 }),
    {
      kind: "select",
      name: "category",
      labelKey: "source.category",
      options: SOURCE_CATEGORY_OPTIONS,
      filter: true,
    },
    {
      kind: "select",
      name: "status",
      labelKey: "common.status",
      options: ACTIVE_OPTIONS,
      filter: true,
    },
    text("website", "common.website", { span: 2 }),
    text("contactPerson", "supplier.contactPerson"),
    { kind: "tel", name: "phone", labelKey: "common.phone" },
    { kind: "tel", name: "mobile", labelKey: "common.mobile" },
    { kind: "email", name: "email", labelKey: "common.email" },
    { kind: "address", name: "address", labelKey: "common.address", span: 2 },
    {
      kind: "select",
      name: "rating",
      labelKey: "source.rating",
      options: SOURCE_RATING_OPTIONS,
      filter: true,
    },
    {
      kind: "relation",
      name: "supplierId",
      labelKey: "module.suppliers.singular",
      collection: "suppliers",
      filter: true,
    },
    { kind: "textarea", name: "notes", labelKey: "common.notes", span: 2 },
  ],
  searchOf: (source) =>
    [
      source.number,
      source.name,
      source.category,
      source.website,
      source.contactPerson,
      source.email,
      source.phone,
      source.address.city,
      source.notes,
    ]
      .filter(Boolean)
      .join(" "),
};

const organizationsConfig: ModuleConfig<"organizations"> = {
  collection: "organizations",
  titleOf: (organization) => organization.name || organization.number,
  statusField: "status",
  statusOptions: PROPERTY_STATUS_OPTIONS,
  fields: [
    text("name", "common.name", { required: true, span: 2 }),
    text("shortName", "site.shortName"),
    {
      kind: "select",
      name: "status",
      labelKey: "common.status",
      options: PROPERTY_STATUS_OPTIONS,
      filter: true,
    },
    { kind: "address", name: "address", labelKey: "common.address", span: 2 },
    text("manager", "organization.manager"),
    { kind: "tel", name: "phone", labelKey: "common.phone" },
    { kind: "email", name: "email", labelKey: "common.email" },
    text("website", "common.website"),
    {
      kind: "textarea",
      name: "description",
      labelKey: "common.description",
      span: 2,
    },
    { kind: "textarea", name: "notes", labelKey: "common.notes", span: 2 },
  ],
  searchOf: (organization) =>
    [
      organization.number,
      organization.name,
      organization.shortName,
      organization.manager,
      organization.address.city,
    ]
      .filter(Boolean)
      .join(" "),
};

const sitesConfig: ModuleConfig<"sites"> = {
  collection: "sites",
  titleOf: (site) => site.name || site.number,
  statusField: "status",
  statusOptions: PROPERTY_STATUS_OPTIONS,
  fields: [
    text("name", "common.name", { required: true, span: 2 }),
    text("shortName", "site.shortName"),
    {
      kind: "relation",
      name: "organizationId",
      labelKey: "module.organizations.singular",
      collection: "organizations",
      filter: true,
    },
    {
      kind: "relation",
      name: "customerId",
      labelKey: "module.customers.singular",
      collection: "customers",
      filter: true,
    },
    {
      kind: "select",
      name: "status",
      labelKey: "common.status",
      options: PROPERTY_STATUS_OPTIONS,
      filter: true,
    },
    { kind: "address", name: "address", labelKey: "common.address", span: 2 },
    text("manager", "site.manager"),
    { kind: "tel", name: "phone", labelKey: "common.phone" },
    { kind: "email", name: "email", labelKey: "common.email" },
    {
      kind: "textarea",
      name: "description",
      labelKey: "common.description",
      span: 2,
    },
    { kind: "textarea", name: "notes", labelKey: "common.notes", span: 2 },
  ],
  searchOf: (site) =>
    [
      site.number,
      site.name,
      site.shortName,
      site.manager,
      site.address.street,
      site.address.city,
    ]
      .filter(Boolean)
      .join(" "),
};

const propertiesConfig: ModuleConfig<"properties"> = {
  collection: "properties",
  titleOf: (property) => property.name || property.number,
  statusField: "status",
  statusOptions: PROPERTY_STATUS_OPTIONS,
  fields: [
    text("name", "common.name", { required: true, span: 2 }),
    {
      kind: "relation",
      name: "siteId",
      labelKey: "module.sites.singular",
      collection: "sites",
      filter: true,
      advanced: true,
    },
    {
      kind: "relation",
      name: "customerId",
      labelKey: "module.customers.singular",
      collection: "customers",
      filter: true,
    },
    {
      kind: "select",
      name: "status",
      labelKey: "common.status",
      options: PROPERTY_STATUS_OPTIONS,
      filter: true,
    },
    { kind: "address", name: "address", labelKey: "common.address", span: 2 },
    { kind: "date", name: "contractStart", labelKey: "customer.contractStart", advanced: true },
    { kind: "date", name: "contractEnd", labelKey: "customer.contractEnd", advanced: true },
    { kind: "textarea", name: "notes", labelKey: "common.notes", span: 2, advanced: true },
      {
      kind: "relation",
      name: "oncallUserId",
      labelKey: "property.oncall",
      collection: "users",
      advanced: true,
    },
],
  searchOf: (property) =>
    [
      property.number,
      property.name,
      property.address.street,
      property.address.city,
    ]
      .filter(Boolean)
      .join(" "),
};

const buildingsConfig: ModuleConfig<"buildings"> = {
  collection: "buildings",
  titleOf: (building) => building.name || building.number,
  statusField: "status",
  statusOptions: PROPERTY_STATUS_OPTIONS,
  fields: [
    text("name", "common.name", { required: true, span: 2 }),
    {
      kind: "relation",
      name: "propertyId",
      labelKey: "module.properties.singular",
      collection: "properties",
      filter: true,
    },
    {
      kind: "select",
      name: "status",
      labelKey: "common.status",
      options: PROPERTY_STATUS_OPTIONS,
      filter: true,
    },
    { kind: "address", name: "address", labelKey: "common.address", span: 2 },
    { ...text("yearBuilt", "common.date"), advanced: true },
    { kind: "number", name: "area", labelKey: "common.area", advanced: true },
    {
      kind: "select",
      name: "conditionStatus",
      labelKey: "asset.conditionStatus",
      options: ASSET_CONDITION_STATUS_OPTIONS,
      filter: true,
      advanced: true,
    },
    { kind: "switch", name: "renewalRequired", labelKey: "renewal.required", advanced: true },
    { kind: "money", name: "renewalCost", labelKey: "renewal.cost", advanced: true },
    {
      kind: "select",
      name: "plannedRenewalYear",
      labelKey: "renewal.year",
      options: RENEWAL_YEAR_OPTIONS,
      filter: true,
      advanced: true,
    },
    {
      kind: "select",
      name: "renewalPriority",
      labelKey: "common.priority",
      options: PRIORITY_OPTIONS,
      filter: true,
      advanced: true,
    },
    { ...text("responsible", "common.responsible"), advanced: true },
    { ...text("conditionNote", "renewal.reason", { span: 2 }), advanced: true },
    {
      kind: "textarea",
      name: "description",
      labelKey: "common.description",
      span: 2,
      advanced: true,
    },
    { kind: "textarea", name: "notes", labelKey: "common.notes", span: 2, advanced: true },
  ],
  searchOf: (building) =>
    [
      building.number,
      building.name,
      building.address.street,
      building.address.city,
    ]
      .filter(Boolean)
      .join(" "),
};

const roomsConfig: ModuleConfig<"rooms"> = {
  collection: "rooms",
  titleOf: (room) =>
    [room.roomNumber, room.name].filter(Boolean).join(" · ") || room.number,
  statusField: "status",
  statusOptions: ACTIVE_OPTIONS,
  fields: [
    text("name", "common.name", { required: true }),
    text("roomNumber", "common.number"),
    {
      kind: "relation",
      name: "buildingId",
      labelKey: "module.buildings.singular",
      collection: "buildings",
      filter: true,
    },
    text("type", "common.type"),
    { kind: "number", name: "area", labelKey: "common.area" },
    {
      kind: "select",
      name: "sia416AreaType",
      labelKey: "area.sia416.type",
      options: SIA416_AREA_OPTIONS,
      advanced: true,
    },
    {
      kind: "select",
      name: "din277AreaType",
      labelKey: "area.din277.type",
      options: DIN277_AREA_OPTIONS,
      advanced: true,
    },
    { kind: "number", name: "workplaces", labelKey: "room.workplaces", advanced: true },
    text("occupant", "room.occupant", { advanced: true }),
    {
      kind: "select",
      name: "conditionStatus",
      labelKey: "asset.conditionStatus",
      options: ASSET_CONDITION_STATUS_OPTIONS,
      filter: true,
      advanced: true,
    },
    { kind: "switch", name: "renewalRequired", labelKey: "renewal.required", advanced: true },
    { kind: "money", name: "renewalCost", labelKey: "renewal.cost", advanced: true },
    {
      kind: "select",
      name: "plannedRenewalYear",
      labelKey: "renewal.year",
      options: RENEWAL_YEAR_OPTIONS,
      filter: true,
      advanced: true,
    },
    {
      kind: "select",
      name: "renewalPriority",
      labelKey: "common.priority",
      options: PRIORITY_OPTIONS,
      filter: true,
      advanced: true,
    },
    { ...text("responsible", "common.responsible"), advanced: true },
    { ...text("conditionNote", "renewal.reason", { span: 2 }), advanced: true },
    {
      kind: "select",
      name: "status",
      labelKey: "common.status",
      options: ACTIVE_OPTIONS,
      filter: true,
    },
    {
      kind: "textarea",
      name: "description",
      labelKey: "common.description",
      span: 2,
    },
  ],
  searchOf: (room) =>
    [room.number, room.name, room.roomNumber, room.type, room.occupant ?? ""]
      .filter(Boolean)
      .join(" "),
};

const assetsConfig: ModuleConfig<"assets"> = {
  collection: "assets",
  titleOf: (asset) => asset.name || asset.number,
  statusField: "status",
  statusOptions: ASSET_STATUS_OPTIONS,
  fields: [
    text("name", "common.name", { required: true, span: 2 }),
    {
      kind: "select",
      name: "category",
      labelKey: "common.category",
      options: ASSET_CATEGORY_OPTIONS,
      filter: true,
    },
    {
      kind: "select",
      name: "status",
      labelKey: "common.status",
      options: ASSET_STATUS_OPTIONS,
      filter: true,
      advanced: true,
    },
    {
      kind: "relation",
      name: "propertyId",
      labelKey: "module.properties.singular",
      collection: "properties",
      filter: true,
    },
    {
      kind: "relation",
      name: "buildingId",
      labelKey: "module.buildings.singular",
      collection: "buildings",
      parentValueField: "propertyId",
      parentKey: "propertyId",
    },
    {
      kind: "relation",
      name: "roomId",
      labelKey: "module.rooms.singular",
      collection: "rooms",
      parentValueField: "buildingId",
      parentKey: "buildingId",
    },
    { ...text("location", "common.location"), advanced: true },
    { ...text("manufacturer", "asset.manufacturer"), advanced: true },
    { ...text("model", "asset.model"), advanced: true },
    { ...text("serialNumber", "asset.serial"), advanced: true },
    { ...text("manufacturedYear", "asset.year"), advanced: true },
    { kind: "money", name: "acquisitionCost", labelKey: "asset.acquisitionCost", advanced: true },
    { kind: "number", name: "expectedLifetimeYears", labelKey: "asset.expectedLifetimeYears", advanced: true },
    { ...text("responsible", "common.responsible"), advanced: true },
    {
      kind: "select",
      name: "lifecycle",
      labelKey: "asset.lifecycle",
      options: ASSET_LIFECYCLE_OPTIONS,
      filter: true,
      advanced: true,
    },
    {
      kind: "select",
      name: "criticality",
      labelKey: "asset.criticality",
      options: ASSET_CRITICALITY_OPTIONS,
      filter: true,
      advanced: true,
    },
    { kind: "date", name: "installedAt", labelKey: "asset.installedAt", advanced: true },
    { kind: "date", name: "warrantyUntil", labelKey: "asset.warrantyUntil", advanced: true },
    {
      kind: "relation",
      name: "supplierId",
      labelKey: "module.suppliers.singular",
      collection: "suppliers",
      filter: true,
      advanced: true,
    },
    {
      kind: "relation",
      name: "parentAssetId",
      labelKey: "asset.parent",
      collection: "assets",
      filter: true,
      advanced: true,
    },
    {
      kind: "relation",
      name: "contractId",
      labelKey: "module.contracts.singular",
      collection: "contracts",
      filter: true,
      advanced: true,
    },
    { ...text("costCenter", "cost.costCenter"), advanced: true },
    {
      kind: "select",
      name: "conditionRating",
      labelKey: "asset.conditionRating",
      options: CONDITION_RATING_OPTIONS,
      applyChange: (value, values) => ({ ...values, conditionRating: Number(value) }),
      advanced: true,
    },
    { kind: "date", name: "conditionAssessedAt", labelKey: "asset.conditionAssessedAt", advanced: true },
    { kind: "money", name: "replacementCost", labelKey: "asset.replacementCost", advanced: true },
    {
      kind: "select",
      name: "plannedReplacementYear",
      labelKey: "asset.plannedReplacementYear",
      options: RENEWAL_YEAR_OPTIONS,
      filter: true,
      advanced: true,
    },
    { kind: "switch", name: "renewalRequired", labelKey: "renewal.required", advanced: true },
    {
      kind: "select",
      name: "renewalPriority",
      labelKey: "common.priority",
      options: PRIORITY_OPTIONS,
      filter: true,
      advanced: true,
    },
    { ...text("conditionNote", "asset.conditionNote", { span: 2 }), advanced: true },
    { ...text("warrantyNote", "asset.warrantyNote", { span: 2 }), advanced: true },
    { kind: "textarea", name: "notes", labelKey: "common.notes", span: 2 },
  ],
  searchOf: (asset) =>
    [
      asset.number,
      asset.name,
      asset.category,
      asset.manufacturer,
      asset.model,
      asset.serialNumber,
      asset.manufacturedYear,
      asset.lifecycle ?? "",
      asset.costCenter ?? "",
    ]
      .filter(Boolean)
      .join(" "),
};

const documentsConfig: ModuleConfig<"documents"> = {
  collection: "documents",
  titleOf: (document) =>
    document.title || document.file?.name || document.number,
  fields: [
    text("title", "common.title", { required: true, span: 2 }),
    {
      kind: "select",
      name: "category",
      labelKey: "common.category",
      options: DOCUMENT_CATEGORY_OPTIONS,
      filter: true,
    },
    { kind: "file", name: "file", labelKey: "documents.file", span: 2 },
    { kind: "date", name: "validUntil", labelKey: "documents.validUntil" },
    {
      kind: "relation",
      name: "propertyId",
      labelKey: "module.properties.singular",
      collection: "properties",
      filter: true,
    },
    {
      kind: "relation",
      name: "buildingId",
      labelKey: "module.buildings.singular",
      collection: "buildings",
      parentValueField: "propertyId",
      parentKey: "propertyId",
    },
    {
      kind: "relation",
      name: "supplierId",
      labelKey: "module.suppliers.singular",
      collection: "suppliers",
    },
    { kind: "textarea", name: "notes", labelKey: "common.notes", span: 2 },
  ],
  searchOf: (document) =>
    [
      document.number,
      document.title,
      document.category,
      document.file?.name,
    ]
      .filter(Boolean)
      .join(" "),
};

const energyConfig: ModuleConfig<"energy"> = {
  collection: "energy",
  titleOf: (entry) => entry.month || entry.number,
  statusField: "type",
  statusOptions: ENERGY_TYPE_OPTIONS,
  fields: [
    {
      kind: "select",
      name: "type",
      labelKey: "energy.type",
      options: ENERGY_TYPE_OPTIONS,
      filter: true,
      // Einheit der neuen Art vorschlagen, sofern keine eigene erfasst ist.
      applyChange: (value, values) => {
        const previous = asString(values.unit).trim();
        const known = ENERGY_KNOWN_UNITS.includes(previous);
        if (previous && !known) return {};
        return { unit: ENERGY_UNITS[asString(value)] ?? previous };
      },
    },
    {
      kind: "text",
      name: "typeOther",
      labelKey: "energy.typeOther",
      visibleWhen: (values) => values.type === "other",
    },
    { kind: "month", name: "month", labelKey: "energy.month", required: true },
    {
      kind: "relation",
      name: "propertyId",
      labelKey: "module.properties.singular",
      collection: "properties",
      filter: true,
    },
    {
      kind: "relation",
      name: "buildingId",
      labelKey: "module.buildings.singular",
      collection: "buildings",
      parentValueField: "propertyId",
      parentKey: "propertyId",
      filter: true,
    },
    { kind: "number", name: "consumption", labelKey: "energy.consumption" },
    {
      kind: "suggest",
      name: "unit",
      labelKey: "energy.unit",
      suggestionsOf: (values) =>
        ENERGY_UNIT_SUGGESTIONS[asString(values.type)] ?? [],
    },
    { kind: "money", name: "cost", labelKey: "energy.cost" },
    { kind: "textarea", name: "notes", labelKey: "common.notes", span: 2 },
  ],
  searchOf: (entry) =>
    [entry.number, entry.month, entry.typeOther, entry.unit, entry.notes]
      .filter(Boolean)
      .join(" "),
};

const solarPlantsConfig: ModuleConfig<"solarplants"> = {
  collection: "solarplants",
  titleOf: (plant) => plant.name || plant.number,
  statusField: "status",
  statusOptions: SOLAR_STATUS_OPTIONS,
  fields: [
    text("name", "common.title", { required: true, span: 2 }),
    {
      kind: "select",
      name: "status",
      labelKey: "common.status",
      options: SOLAR_STATUS_OPTIONS,
      filter: true,
    },
    { kind: "number", name: "power", labelKey: "solar.power" },
    { kind: "date", name: "commissionedAt", labelKey: "solar.commissionedAt" },
    {
      kind: "relation",
      name: "propertyId",
      labelKey: "module.properties.singular",
      collection: "properties",
      filter: true,
    },
    {
      kind: "relation",
      name: "buildingId",
      labelKey: "module.buildings.singular",
      collection: "buildings",
      parentValueField: "propertyId",
      parentKey: "propertyId",
      filter: true,
    },
    {
      kind: "relation",
      name: "assetId",
      labelKey: "module.assets.singular",
      collection: "assets",
    },
    { kind: "number", name: "moduleCount", labelKey: "solar.moduleCount" },
    text("moduleType", "solar.moduleType"),
    text("orientation", "solar.orientation"),
    text("inverter", "solar.inverter"),
    { kind: "number", name: "inverterCount", labelKey: "solar.inverterCount" },
    {
      kind: "number",
      name: "batteryCapacity",
      labelKey: "solar.batteryCapacity",
    },
    text("batteryType", "solar.batteryType"),
    {
      kind: "relation",
      name: "supplierId",
      labelKey: "module.suppliers.singular",
      collection: "suppliers",
    },
    { kind: "money", name: "feedInTariff", labelKey: "solar.feedInTariff" },
    {
      kind: "money",
      name: "electricityPrice",
      labelKey: "solar.electricityPrice",
    },
    { kind: "number", name: "co2Factor", labelKey: "solar.co2Factor" },
    { kind: "money", name: "investment", labelKey: "solar.investment" },
    {
      kind: "date",
      name: "nextMaintenance",
      labelKey: "solar.nextMaintenance",
    },
    { kind: "textarea", name: "notes", labelKey: "common.notes", span: 2 },
  ],
  searchOf: (plant) =>
    [plant.number, plant.name, plant.inverter, plant.moduleType, plant.notes]
      .filter(Boolean)
      .join(" "),
};

const solarYieldsConfig: ModuleConfig<"solaryields"> = {
  collection: "solaryields",
  titleOf: (entry) => entry.month || entry.number,
  fields: [
    {
      kind: "relation",
      name: "plantId",
      labelKey: "module.solarplants.singular",
      collection: "solarplants",
      required: true,
      filter: true,
    },
    { kind: "month", name: "month", labelKey: "energy.month", required: true },
    { kind: "number", name: "production", labelKey: "solar.production" },
    { kind: "number", name: "selfUse", labelKey: "solar.selfUse" },
    { kind: "number", name: "feedIn", labelKey: "solar.feedIn" },
    { kind: "number", name: "batteryUse", labelKey: "solar.batteryUse" },
    { kind: "money", name: "revenue", labelKey: "solar.revenue" },
    { kind: "money", name: "savings", labelKey: "solar.savings" },
    { kind: "money", name: "cost", labelKey: "solar.cost" },
    { kind: "textarea", name: "notes", labelKey: "common.notes", span: 2 },
  ],
  searchOf: (entry) =>
    [entry.number, entry.month, entry.notes].filter(Boolean).join(" "),
};

const appointmentsConfig: ModuleConfig<"appointments"> = {
  collection: "appointments",
  titleOf: (appointment) => appointment.title || appointment.number,
  statusField: "status",
  statusOptions: APPOINTMENT_STATUS_OPTIONS,
  fields: [
    text("title", "common.title", { required: true, span: 2 }),
    {
      kind: "select",
      name: "type",
      labelKey: "appointment.type",
      options: APPOINTMENT_TYPE_OPTIONS,
      filter: true,
    },
    {
      kind: "select",
      name: "status",
      labelKey: "common.status",
      options: APPOINTMENT_STATUS_OPTIONS,
      filter: true,
    },
    { kind: "date", name: "date", labelKey: "common.date", required: true },
    {
      kind: "select",
      name: "repeat",
      labelKey: "calendar.repeat",
      options: APPOINTMENT_REPEAT_OPTIONS,
    },
    text("location", "common.location"),
    {
      kind: "relation",
      name: "customerId",
      labelKey: "module.customers.singular",
      collection: "customers",
    },
    {
      kind: "relation",
      name: "propertyId",
      labelKey: "module.properties.singular",
      collection: "properties",
      filter: true,
    },
    text("assignee", "common.assignee"),
    {
      kind: "relation",
      name: "assigneeUserId",
      labelKey: "user.assignee",
      collection: "users",
      filter: true,
    },
    {
      kind: "textarea",
      name: "description",
      labelKey: "common.description",
      span: 2,
    },
  ],
  searchOf: (appointment) =>
    [
      appointment.number,
      appointment.title,
      appointment.location,
      appointment.assignee,
      appointment.description,
    ]
      .filter(Boolean)
      .join(" "),
};

const ordersConfig: ModuleConfig<"orders"> = {
  collection: "orders",
  titleOf: (order) => order.title || order.number,
  statusField: "status",
  statusOptions: ORDER_STATUS_OPTIONS,
  fields: [
    text("title", "common.title", { required: true, span: 2 }),
    {
      kind: "select",
      name: "status",
      advanced: true,
      labelKey: "common.status",
      options: ORDER_STATUS_OPTIONS,
      filter: true,
    },
    {
      kind: "select",
      name: "priority",
      labelKey: "common.priority",
      options: PRIORITY_OPTIONS,
      filter: true,
    },
    { kind: "date", name: "dueDate", labelKey: "common.dueDate" },
    {
      kind: "relation",
      name: "customerId",
      advanced: true,
      labelKey: "module.customers.singular",
      collection: "customers",
    },
    {
      kind: "relation",
      name: "propertyId",
      labelKey: "module.properties.singular",
      collection: "properties",
      filter: true,
    },
    {
      kind: "relation",
      name: "buildingId",
      labelKey: "module.buildings.singular",
      collection: "buildings",
      parentValueField: "propertyId",
      parentKey: "propertyId",
    },
    {
      kind: "relation",
      name: "roomId",
      labelKey: "module.rooms.singular",
      collection: "rooms",
      parentValueField: "buildingId",
      parentKey: "buildingId",
    },
    {
      kind: "relation",
      name: "assetId",
      advanced: true,
      labelKey: "module.assets.singular",
      collection: "assets",
    },
    {
      kind: "relation",
      name: "outdoorAreaId",
      advanced: true,
      labelKey: "module.outdoorAreas.singular",
      collection: "outdoorAreas",
    },
    {
      kind: "relation",
      name: "vehicleId",
      advanced: true,
      labelKey: "module.vehicles.singular",
      collection: "vehicles",
    },
    {
      kind: "relation",
      name: "toolId",
      advanced: true,
      labelKey: "module.tools.singular",
      collection: "tools",
    },
    {
      kind: "relation",
      name: "quoteId",
      advanced: true,
      labelKey: "module.quotes.singular",
      collection: "quotes",
    },
    {
      kind: "relation",
      name: "supplierId",
      advanced: true,
      labelKey: "module.suppliers.singular",
      collection: "suppliers",
      filter: true,
    },
    text("assignee", "common.assignee", { advanced: true }),
    {
      kind: "relation",
      name: "assigneeUserId",
      labelKey: "user.assignee",
      collection: "users",
      filter: true,
    },
    text("assigneeTeam", "user.team", { advanced: true }),
    { kind: "number", name: "hourlyRate", labelKey: "settings.hourlyRate", advanced: true },
    {
      kind: "textarea",
      name: "description",
      labelKey: "common.description",
      span: 2,
    },
  ],
  searchOf: (order) =>
    [order.number, order.title, order.description, order.assignee]
      .filter(Boolean)
      .join(" "),
};

const maintenancesConfig: ModuleConfig<"maintenances"> = {
  collection: "maintenances",
  titleOf: (maintenance) => maintenance.title || maintenance.number,
  statusField: "status",
  statusOptions: MAINTENANCE_STATUS_OPTIONS,
  fields: [
    text("title", "common.title", { required: true, span: 2 }),
    {
      kind: "select",
      name: "status",
      advanced: true,
      labelKey: "common.status",
      options: MAINTENANCE_STATUS_OPTIONS,
      filter: true,
    },
    {
      kind: "select",
      name: "interval",
      labelKey: "interval.annual",
      options: INTERVAL_OPTIONS,
      filter: true,
    },
    { kind: "date", name: "lastDate", labelKey: "common.date" },
    { kind: "date", name: "nextDate", labelKey: "common.dueDate" },
    {
      kind: "relation",
      name: "propertyId",
      labelKey: "module.properties.singular",
      collection: "properties",
      filter: true,
    },
    {
      kind: "relation",
      name: "buildingId",
      labelKey: "module.buildings.singular",
      collection: "buildings",
      parentValueField: "propertyId",
      parentKey: "propertyId",
    },
    {
      kind: "relation",
      name: "assetId",
      labelKey: "module.assets.singular",
      collection: "assets",
    },
    {
      kind: "relation",
      name: "vehicleId",
      advanced: true,
      labelKey: "module.vehicles.singular",
      collection: "vehicles",
    },
    {
      kind: "relation",
      name: "toolId",
      advanced: true,
      labelKey: "module.tools.singular",
      collection: "tools",
    },
    {
      kind: "relation",
      name: "supplierId",
      advanced: true,
      labelKey: "module.suppliers.singular",
      collection: "suppliers",
      filter: true,
    },
    text("company", "settings.company", { advanced: true }),
    text("responsible", "common.responsible"),
    {
      kind: "relation",
      name: "assigneeUserId",
      labelKey: "user.assignee",
      collection: "users",
      filter: true,
    },
    text("assigneeTeam", "user.team", { advanced: true }),
    text("legalBasis", "operator.legalBasis", { advanced: true }),
    text("dutyCategory", "operator.dutyCategory", { advanced: true }),
    {
      kind: "textarea",
      name: "description",
      labelKey: "common.description",
      span: 2,
    },
  ],
  searchOf: (maintenance) =>
    [
      maintenance.number,
      maintenance.title,
      maintenance.company,
      maintenance.responsible,
    ]
      .filter(Boolean)
      .join(" "),
};

/** Naechsten Termin aus Datum und Intervall vorschlagen. */
const withNextDate = (values: FormValues): FormValues => {
  const date = asString(values.date);
  const months =
    INTERVAL_MONTHS[asString(values.interval) as MaintenanceInterval] ?? 12;
  const next = nextControlDate(date, months);
  return next ? { nextDate: next } : {};
};

const legionellaConfig: ModuleConfig<"legionella"> = {
  collection: "legionella",
  titleOf: (check) => check.title || check.system || check.number,
  statusField: "result",
  statusOptions: LEGIONELLA_RESULT_OPTIONS,
  fields: [
    text("title", "common.title", { required: true, span: 2 }),
    {
      kind: "select",
      name: "result",
      labelKey: "legionella.result",
      options: LEGIONELLA_RESULT_OPTIONS,
      filter: true,
    },
    {
      kind: "relation",
      name: "propertyId",
      labelKey: "module.properties.singular",
      collection: "properties",
      filter: true,
    },
    {
      kind: "relation",
      name: "buildingId",
      labelKey: "module.buildings.singular",
      collection: "buildings",
      parentValueField: "propertyId",
      parentKey: "propertyId",
      filter: true,
    },
    text("system", "legionella.system"),
    text("measuringPoint", "legionella.point"),
    {
      kind: "date",
      name: "date",
      labelKey: "common.date",
      applyChange: (value, values) => withNextDate({ ...values, date: value }),
    },
    {
      kind: "select",
      name: "interval",
      labelKey: "legionella.interval",
      options: INTERVAL_OPTIONS,
      filter: true,
      applyChange: (value, values) =>
        withNextDate({ ...values, interval: value }),
    },
    { kind: "date", name: "nextDate", labelKey: "legionella.nextControl" },
    text("responsible", "common.responsible", { advanced: true }),

    { kind: "number", name: "hotTemp", labelKey: "legionella.hotTemp" },
    { kind: "number", name: "coldTemp", labelKey: "legionella.coldTemp" },
    { kind: "number", name: "cfu", labelKey: "legionella.cfu" },
    {
      kind: "textarea",
      name: "measures",
      advanced: true,
      labelKey: "legionella.measures",
      span: 2,
    },
    { kind: "textarea", name: "notes", labelKey: "common.notes", span: 2 },
  ],
  searchOf: (check) =>
    [
      check.number,
      check.title,
      check.system,
      check.measuringPoint,
      check.responsible,
    ]
      .filter(Boolean)
      .join(" "),
};

const rcdConfig: ModuleConfig<"rcd"> = {
  collection: "rcd",
  titleOf: (check) => check.title || check.device || check.number,
  statusField: "status",
  statusOptions: RCD_STATUS_OPTIONS,
  fields: [
    text("title", "common.title", { required: true, span: 2 }),
    {
      kind: "select",
      name: "status",
      advanced: true,
      labelKey: "common.status",
      options: RCD_STATUS_OPTIONS,
      filter: true,
    },
    {
      kind: "select",
      name: "result",
      labelKey: "rcd.result",
      options: RCD_RESULT_OPTIONS,
      filter: true,
    },
    {
      kind: "relation",
      name: "propertyId",
      labelKey: "module.properties.singular",
      collection: "properties",
      filter: true,
    },
    {
      kind: "relation",
      name: "buildingId",
      labelKey: "module.buildings.singular",
      collection: "buildings",
      parentValueField: "propertyId",
      parentKey: "propertyId",
      filter: true,
    },
    {
      kind: "relation",
      name: "assetId",
      advanced: true,
      labelKey: "module.assets.singular",
      collection: "assets",
    },
    text("distribution", "rcd.distribution", { advanced: true }),

    text("device", "rcd.device"),
    {
      kind: "date",
      name: "date",
      labelKey: "rcd.testDate",
      applyChange: (value, values) => withNextDate({ ...values, date: value }),
    },
    text("tester", "rcd.tester", { advanced: true }),

    {
      kind: "select",
      name: "interval",
      labelKey: "legionella.interval",
      options: INTERVAL_OPTIONS,
      filter: true,
      applyChange: (value, values) =>
        withNextDate({ ...values, interval: value }),
    },
    { kind: "date", name: "nextDate", labelKey: "rcd.nextControl" },
    { kind: "textarea", name: "notes", labelKey: "common.notes", span: 2 },
  ],
  searchOf: (check) =>
    [check.number, check.title, check.device, check.distribution, check.tester]
      .filter(Boolean)
      .join(" "),
};

const inspectionsConfig: ModuleConfig<"inspections"> = {
  collection: "inspections",
  titleOf: (check) => check.title || check.customType || check.number,
  statusField: "status",
  statusOptions: RCD_STATUS_OPTIONS,
  fields: [
    text("title", "common.title", { required: true, span: 2 }),
    {
      kind: "select",
      name: "type",
      labelKey: "inspection.kind",
      options: INSPECTION_TYPE_OPTIONS,
      filter: true,
      /** Bei der technischen Anlagenkontrolle bleiben andere Kontrollarten
          ausgeblendet - sie gehoeren nicht zu diesem Ablauf. */
      visibleWhen: (values) => values.type !== "asset",
      applyChange: (value) => ({
        checklist: suvaChecklist("inspections", asString(value)),
      }),
    },
    text("customType", "inspection.customType", {
      visibleWhen: (values) => values.type === "custom",
    }),
    {
      kind: "select",
      name: "status",
      advanced: true,
      labelKey: "common.status",
      options: RCD_STATUS_OPTIONS,
      filter: true,
    },
    {
      kind: "select",
      name: "result",
      labelKey: "rcd.result",
      options: RCD_RESULT_OPTIONS,
      filter: true,
    },
    {
      kind: "relation",
      name: "propertyId",
      labelKey: "module.properties.singular",
      collection: "properties",
      filter: true,
    },
    {
      kind: "relation",
      name: "buildingId",
      labelKey: "module.buildings.singular",
      collection: "buildings",
      parentValueField: "propertyId",
      parentKey: "propertyId",
      filter: true,
    },
    {
      kind: "relation",
      name: "roomId",
      advanced: true,
      labelKey: "module.rooms.singular",
      collection: "rooms",
      parentValueField: "buildingId",
      parentKey: "buildingId",
    },
    {
      kind: "relation",
      name: "assetId",
      labelKey: "module.assets.singular",
      collection: "assets",
      /** Anlage waehlen uebernimmt ihre Bezuege und die passende Checkliste:
          Heizung, Lueftung usw. bekommen je eigene Pruefpunkte. */
      applyChange: (value, values, entity) => {
        const asset = entity as Asset | undefined;
        if (!asset || asString(values.type) !== "asset") return {};
        return {
          title: asString(values.title) || `Kontrolle ${asset.name}`,
          propertyId: asset.propertyId ?? values.propertyId,
          buildingId: asset.buildingId ?? values.buildingId,
          roomId: asset.roomId ?? values.roomId,
          assetKind: assetChecklistKind({
            category: asString(asset.category),
            name: asset.name,
            model: asset.model,
            manufacturer: asset.manufacturer,
          }),
          checklist: assetChecklist({
            category: asString(asset.category),
            name: asset.name,
            model: asset.model,
            manufacturer: asset.manufacturer,
          }),
        };
      },
    },
    {
      kind: "select",
      name: "assetKind",
      advanced: true,
      labelKey: "inspection.assetKind",
      options: ASSET_KIND_OPTIONS,
      visibleWhen: (values) => values.type === "asset",
      applyChange: (value) => ({
        checklist: assetKindChecklist(asString(value)),
      }),
    },
    {
      kind: "date",
      name: "date",
      labelKey: "rcd.testDate",
      applyChange: (value, values) => withNextDate({ ...values, date: value }),
    },
    text("tester", "rcd.tester", { advanced: true }),

    text("legalBasis", "operator.legalBasis", { advanced: true }),

    text("dutyCategory", "operator.dutyCategory", { advanced: true }),

    {
      kind: "relation",
      name: "supplierId",
      advanced: true,
      labelKey: "module.suppliers.singular",
      collection: "suppliers",
    },
    {
      kind: "select",
      name: "interval",
      labelKey: "legionella.interval",
      options: INTERVAL_OPTIONS,
      filter: true,
      applyChange: (value, values) =>
        withNextDate({ ...values, interval: value }),
    },
    { kind: "date", name: "nextDate", labelKey: "rcd.nextControl" },
    {
      kind: "relation",
      name: "assigneeUserId",
      advanced: true,
      labelKey: "user.assignee",
      collection: "users",
    },
    {
      kind: "textarea",
      name: "measures",
      advanced: true,
      labelKey: "legionella.measures",
      span: 2,
    },
    { kind: "textarea", name: "notes", labelKey: "common.notes", span: 2 },
  ],
  searchOf: (check) =>
    [check.number, check.title, check.customType, check.tester]
      .filter(Boolean)
      .join(" "),
};

/** Ueblicher Abstand je Kontrollart nach Norm-Praxis. */
const PLAYGROUND_INTERVALS: Record<string, MaintenanceInterval> = {
  visual: "monthly",
  functional: "quarterly",
  periodic: "annual",
};

/**
 * Naechste Spielplatzkontrolle vorschlagen.
 *
 * Beim Wechsel der Kontrollart wird zusaetzlich der uebliche Abstand gesetzt,
 * ein bereits gewaehlter Abstand bleibt beim Aendern von Datum erhalten.
 */
const withPlaygroundNextDate = (values: FormValues): FormValues => {
  const interval = asString(values.interval) as MaintenanceInterval;
  const months = INTERVAL_MONTHS[interval] ?? 12;
  const next = nextControlDate(asString(values.date), months);
  return next ? { interval, nextDate: next } : { interval };
};

const playgroundChecksConfig: ModuleConfig<"playgroundchecks"> = {
  collection: "playgroundchecks",
  titleOf: (check) => check.title || check.number,
  statusField: "status",
  statusOptions: RCD_STATUS_OPTIONS,
  fields: [
    text("title", "playground.name", { required: true, span: 2 }),
    {
      kind: "select",
      name: "type",
      labelKey: "playground.kind",
      options: PLAYGROUND_TYPE_OPTIONS,
      filter: true,
      applyChange: (value, values) =>
        withPlaygroundNextDate({
          interval: PLAYGROUND_INTERVALS[asString(value)] ?? values.interval,
          checklist: suvaChecklist("playgroundchecks", asString(value)),
        }),
    },
    {
      kind: "select",
      name: "status",
      advanced: true,
      labelKey: "common.status",
      options: RCD_STATUS_OPTIONS,
      filter: true,
    },
    {
      kind: "relation",
      name: "propertyId",
      labelKey: "module.properties.singular",
      collection: "properties",
      filter: true,
    },
    {
      kind: "relation",
      name: "buildingId",
      labelKey: "module.buildings.singular",
      collection: "buildings",
      parentValueField: "propertyId",
      parentKey: "propertyId",
      filter: true,
    },
    text("location", "playground.location"),
    {
      kind: "date",
      name: "date",
      labelKey: "playground.date",
      applyChange: (value, values) =>
        withPlaygroundNextDate({ ...values, date: value }),
    },
    text("inspector", "playground.inspector", { advanced: true }),

    {
      kind: "select",
      name: "condition",
      labelKey: "playground.conditionLabel",
      options: PLAYGROUND_CONDITION_OPTIONS,
      filter: true,
    },
    {
      kind: "relation",
      name: "supplierId",
      advanced: true,
      labelKey: "module.suppliers.singular",
      collection: "suppliers",
    },
    {
      kind: "select",
      name: "interval",
      labelKey: "legionella.interval",
      options: INTERVAL_OPTIONS,
      filter: true,
      applyChange: (value, values) =>
        withPlaygroundNextDate({ ...values, interval: value }),
    },
    { kind: "date", name: "nextDate", labelKey: "playground.nextControl" },
    {
      kind: "relation",
      name: "assigneeUserId",
      advanced: true,
      labelKey: "user.assignee",
      collection: "users",
    },
    {
      kind: "textarea",
      name: "defects",
      labelKey: "playground.defects",
      span: 2,
    },
    {
      kind: "textarea",
      name: "measures",
      labelKey: "legionella.measures",
      span: 2,
    },
    { kind: "textarea", name: "notes", labelKey: "common.notes", span: 2 },
  ],
  searchOf: (check) =>
    [check.number, check.title, check.location, check.inspector, check.defects]
      .filter(Boolean)
      .join(" "),
};

/** Ueblicher Abstand je Brandschutzelement nach Praxis. */
const FIRE_INTERVALS: Record<string, MaintenanceInterval> = {
  extinguisher: "annual",
  alarm: "annual",
  escapeRoute: "monthly",
  emergencyExit: "monthly",
  fireDoor: "semiannual",
  smokeExtraction: "annual",
  extinguishingWater: "annual",
  signage: "semiannual",
  firing: "annual",
  custom: "annual",
};

/**
 * Naechste Brandschutzkontrolle vorschlagen.
 *
 * Beim Wechsel der Kontrollart wird zusaetzlich der uebliche Abstand gesetzt,
 * ein bereits gewaehlter Abstand bleibt beim Aendern des Datums erhalten.
 */
const withFireNextDate = (values: FormValues): FormValues => {
  const interval = asString(values.interval) as MaintenanceInterval;
  const months = INTERVAL_MONTHS[interval] ?? 12;
  const next = nextControlDate(asString(values.date), months);
  return next ? { interval, nextDate: next } : { interval };
};

const fireChecksConfig: ModuleConfig<"firechecks"> = {
  collection: "firechecks",
  titleOf: (check) => check.title || check.number,
  statusField: "status",
  statusOptions: RCD_STATUS_OPTIONS,
  fields: [
    text("title", "common.title", { required: true, span: 2 }),
    {
      kind: "select",
      name: "type",
      labelKey: "fire.kind",
      options: FIRE_TYPE_OPTIONS,
      filter: true,
      applyChange: (value, values) => ({
        ...withFireNextDate({
          ...values,
          interval: FIRE_INTERVALS[asString(value)] ?? values.interval,
        }),
        checklist: suvaChecklist("firechecks", asString(value)),
      }),
    },
    text("customType", "fire.customType", {
      visibleWhen: (values) => values.type === "custom",
    }),
    {
      kind: "select",
      name: "status",
      advanced: true,
      labelKey: "common.status",
      options: RCD_STATUS_OPTIONS,
      filter: true,
    },
    {
      kind: "relation",
      name: "propertyId",
      labelKey: "module.properties.singular",
      collection: "properties",
      filter: true,
    },
    {
      kind: "relation",
      name: "buildingId",
      labelKey: "module.buildings.singular",
      collection: "buildings",
      parentValueField: "propertyId",
      parentKey: "propertyId",
      filter: true,
    },
    {
      kind: "relation",
      name: "roomId",
      advanced: true,
      labelKey: "module.rooms.singular",
      collection: "rooms",
      parentValueField: "buildingId",
      parentKey: "buildingId",
    },
    text("area", "fire.area", { advanced: true }),

    {
      kind: "relation",
      name: "assetId",
      advanced: true,
      labelKey: "module.assets.singular",
      collection: "assets",
    },
    text("firingSystem", "firing.system", {
      visibleWhen: (values) => values.type === "firing",
    }),
    {
      kind: "select",
      name: "fuel",
      advanced: true,
      labelKey: "firing.fuel",
      options: FIRING_FUEL_OPTIONS,
      visibleWhen: (values) => values.type === "firing",
    },
    text("sweeper", "firing.sweeper", {
      visibleWhen: (values) => values.type === "firing",
    }),
    {
      kind: "select",
      name: "firingScope",
      advanced: true,
      labelKey: "firing.scope",
      options: FIRING_SCOPE_OPTIONS,
      visibleWhen: (values) => values.type === "firing",
    },
    {
      kind: "number",
      name: "coValue",
      advanced: true,
      labelKey: "firing.co",
      visibleWhen: (values) => values.type === "firing",
    },
    {
      kind: "number",
      name: "sootNumber",
      advanced: true,
      labelKey: "firing.soot",
      visibleWhen: (values) => values.type === "firing",
    },
    {
      kind: "number",
      name: "exhaustTemperature",
      advanced: true,
      labelKey: "firing.exhaust",
      visibleWhen: (values) => values.type === "firing",
    },
    {
      kind: "number",
      name: "efficiency",
      advanced: true,
      labelKey: "firing.efficiency",
      visibleWhen: (values) => values.type === "firing",
    },
    {
      kind: "textarea",
      name: "measurements",
      advanced: true,
      labelKey: "firing.measurements",
      span: 2,
      visibleWhen: (values) => values.type === "firing",
    },
    {
      kind: "date",
      name: "date",
      labelKey: "fire.date",
      applyChange: (value, values) =>
        withFireNextDate({ ...values, date: value }),
    },
    text("inspector", "fire.inspector", { advanced: true }),

    {
      kind: "select",
      name: "condition",
      labelKey: "fire.conditionLabel",
      options: FIRE_CONDITION_OPTIONS,
      filter: true,
    },
    {
      kind: "relation",
      name: "supplierId",
      advanced: true,
      labelKey: "module.suppliers.singular",
      collection: "suppliers",
    },
    {
      kind: "select",
      name: "interval",
      labelKey: "legionella.interval",
      options: INTERVAL_OPTIONS,
      filter: true,
      applyChange: (value, values) =>
        withFireNextDate({ ...values, interval: value }),
    },
    { kind: "date", name: "nextDate", labelKey: "fire.nextControl" },
    {
      kind: "relation",
      name: "assigneeUserId",
      advanced: true,
      labelKey: "fire.responsible",
      collection: "users",
    },
    { kind: "date", name: "dueDate", labelKey: "fire.dueDate" , advanced: true },
    { kind: "textarea", name: "defects", labelKey: "fire.defects", span: 2 },
    {
      kind: "textarea",
      name: "measures",
      labelKey: "legionella.measures",
      span: 2,
    },
    { kind: "textarea", name: "notes", labelKey: "common.notes", span: 2 },
  ],
  searchOf: (check) =>
    [
      check.number,
      check.title,
      check.customType,
      check.area,
      check.inspector,
      check.firingSystem,
      check.sweeper,
      check.defects,
    ]
      .filter(Boolean)
      .join(" "),
};

const keysConfig: ModuleConfig<"keys"> = {
  collection: "keys",
  titleOf: (key) => key.title || key.keyNumber || key.number,
  statusField: "status",
  statusOptions: KEY_STATUS_OPTIONS,
  fields: [
    text("title", "keys.name", { required: true, span: 2 }),
    text("keyNumber", "keys.keyNumber"),
    {
      kind: "select",
      name: "status",
      labelKey: "common.status",
      options: KEY_STATUS_OPTIONS,
      filter: true,
    },
    {
      kind: "relation",
      name: "propertyId",
      labelKey: "module.properties.singular",
      collection: "properties",
      filter: true,
    },
    {
      kind: "relation",
      name: "buildingId",
      labelKey: "module.buildings.singular",
      collection: "buildings",
      parentValueField: "propertyId",
      parentKey: "propertyId",
      filter: true,
    },
    {
      kind: "relation",
      name: "roomId",
      labelKey: "module.rooms.singular",
      collection: "rooms",
      parentValueField: "buildingId",
      parentKey: "buildingId",
    },
    text("location", "keys.location"),
    text("issuedTo", "keys.issuedTo"),
    { kind: "date", name: "issuedAt", labelKey: "keys.issuedAt" },
    { kind: "date", name: "returnedAt", labelKey: "keys.returnedAt" },
    { kind: "textarea", name: "notes", labelKey: "common.notes", span: 2 },
  ],
  searchOf: (key) =>
    [key.number, key.title, key.keyNumber, key.location, key.issuedTo]
      .filter(Boolean)
      .join(" "),
};

const inventoryConfig: ModuleConfig<"inventory"> = {
  collection: "inventory",
  titleOf: (item) => item.title || item.inventoryNumber || item.number,
  fields: [
    text("title", "common.title", { required: true, span: 2 }),
    text("inventoryNumber", "inventory.inventoryNumber"),
    {
      kind: "select",
      name: "category",
      labelKey: "common.category",
      options: INVENTORY_CATEGORY_OPTIONS,
      filter: true,
    },
    {
      kind: "select",
      name: "condition",
      labelKey: "inventory.condition",
      options: CONDITION_OPTIONS,
      filter: true,
    },
    {
      kind: "relation",
      name: "propertyId",
      labelKey: "module.properties.singular",
      collection: "properties",
      filter: true,
    },
    {
      kind: "relation",
      name: "buildingId",
      labelKey: "module.buildings.singular",
      collection: "buildings",
      parentValueField: "propertyId",
      parentKey: "propertyId",
      filter: true,
    },
    {
      kind: "relation",
      name: "roomId",
      labelKey: "module.rooms.singular",
      collection: "rooms",
      parentValueField: "buildingId",
      parentKey: "buildingId",
    },
    text("location", "keys.location"),
    text("manufacturer", "asset.manufacturer"),
    text("model", "asset.model"),
    text("serial", "asset.serial"),
    { kind: "date", name: "purchaseDate", labelKey: "inventory.purchaseDate" },
    { kind: "number", name: "price", labelKey: "inventory.price" },
    {
      kind: "relation",
      name: "supplierId",
      labelKey: "module.suppliers.singular",
      collection: "suppliers",
      filter: true,
    },
    {
      kind: "relation",
      name: "sourceId",
      labelKey: "module.sources.singular",
      collection: "sources",
      filter: true,
    },
    {
      kind: "date",
      name: "warrantyUntil",
      labelKey: "inventory.warrantyUntil",
    },
    { kind: "textarea", name: "notes", labelKey: "common.notes", span: 2 },
  ],
  searchOf: (item) =>
    [item.number, item.title, item.inventoryNumber, item.serial, item.location]
      .filter(Boolean)
      .join(" "),
};

const vehiclesConfig: ModuleConfig<"vehicles"> = {
  collection: "vehicles",
  titleOf: (vehicle) => vehicle.title || vehicle.plate || vehicle.number,
  statusField: "status",
  statusOptions: VEHICLE_STATUS_OPTIONS,
  fields: [
    text("title", "common.title", { required: true, span: 2 }),
    text("plate", "vehicle.plate"),
    {
      kind: "select",
      name: "status",
      labelKey: "common.status",
      options: VEHICLE_STATUS_OPTIONS,
      filter: true,
    },
    text("brand", "vehicle.brand"),
    text("model", "asset.model"),
    text("year", "asset.year"),
    text("vin", "vehicle.vin"),
    { kind: "number", name: "mileage", labelKey: "vehicle.mileage" },
    { kind: "number", name: "operatingHours", labelKey: "vehicle.operatingHours" },
    text("fuelType", "vehicle.fuelType"),
    { kind: "number", name: "fuelConsumption", labelKey: "vehicle.fuelConsumption" },
    text("fuelUnit", "vehicle.fuelUnit"),
    text("driver", "vehicle.driver"),
    text("licenseRequirements", "vehicle.licenseRequirements", { span: 2 }),
    {
      kind: "relation",
      name: "assigneeUserId",
      labelKey: "user.assignee",
      collection: "users",
    },
    {
      kind: "relation",
      name: "propertyId",
      labelKey: "module.properties.singular",
      collection: "properties",
      filter: true,
    },
    {
      kind: "select",
      name: "serviceType",
      labelKey: "vehicle.serviceType",
      options: VEHICLE_SERVICE_OPTIONS,
      filter: true,
    },
    { kind: "date", name: "lastService", labelKey: "vehicle.lastService" },
    text("serviceProvider", "vehicle.serviceProvider"),
    { kind: "number", name: "serviceCost", labelKey: "vehicle.serviceCost" },
    { kind: "date", name: "nextService", labelKey: "vehicle.nextService" },
    { kind: "number", name: "serviceIntervalMonths", labelKey: "vehicle.serviceIntervalMonths" },
    { kind: "number", name: "serviceIntervalKm", labelKey: "vehicle.serviceIntervalKm" },
    { kind: "number", name: "serviceIntervalHours", labelKey: "vehicle.serviceIntervalHours" },
    { kind: "date", name: "tireChange", labelKey: "vehicle.tireChange" },
    {
      kind: "date",
      name: "nextInspection",
      labelKey: "vehicle.nextInspection",
    },
    text("insurer", "vehicle.insurer"),
    text("policyNumber", "vehicle.policyNumber"),
    {
      kind: "date",
      name: "insuranceUntil",
      labelKey: "vehicle.insuranceUntil",
    },
    { kind: "textarea", name: "notes", labelKey: "common.notes", span: 2 },
  ],
  searchOf: (vehicle) =>
    [
      vehicle.number,
      vehicle.title,
      vehicle.plate,
      vehicle.brand,
      vehicle.model,
      vehicle.serviceProvider,
      vehicle.serviceType,
      vehicle.fuelType,
      vehicle.licenseRequirements,
    ]
      .filter(Boolean)
      .join(" "),
};

const toolsConfig: ModuleConfig<"tools"> = {
  collection: "tools",
  titleOf: (tool) => tool.title || tool.toolNumber || tool.number,
  statusField: "status",
  statusOptions: KEY_STATUS_OPTIONS,
  fields: [
    text("title", "common.title", { required: true, span: 2 }),
    text("toolNumber", "tool.toolNumber"),
    {
      kind: "select",
      name: "status",
      labelKey: "common.status",
      options: KEY_STATUS_OPTIONS,
      filter: true,
    },
    {
      kind: "select",
      name: "category",
      labelKey: "common.category",
      options: INVENTORY_CATEGORY_OPTIONS,
      filter: true,
    },
    {
      kind: "select",
      name: "condition",
      labelKey: "inventory.condition",
      options: CONDITION_OPTIONS,
      filter: true,
    },
    text("manufacturer", "asset.manufacturer"),
    text("serial", "asset.serial"),
    {
      kind: "relation",
      name: "propertyId",
      labelKey: "module.properties.singular",
      collection: "properties",
      filter: true,
    },
    {
      kind: "relation",
      name: "buildingId",
      labelKey: "module.buildings.singular",
      collection: "buildings",
      parentValueField: "propertyId",
      parentKey: "propertyId",
      filter: true,
    },
    text("location", "keys.location"),
    { kind: "date", name: "nextCheck", labelKey: "tool.nextCheck" },
    { kind: "number", name: "operatingHours", labelKey: "vehicle.operatingHours" },
    text("fuelType", "vehicle.fuelType"),
    { kind: "number", name: "fuelConsumption", labelKey: "vehicle.fuelConsumption" },
    text("fuelUnit", "vehicle.fuelUnit"),
    text("licenseRequirements", "vehicle.licenseRequirements", { span: 2 }),
    { kind: "date", name: "lastService", labelKey: "vehicle.lastService" },
    { kind: "date", name: "nextService", labelKey: "vehicle.nextService" },
    { kind: "number", name: "serviceIntervalHours", labelKey: "vehicle.serviceIntervalHours" },
    { kind: "number", name: "serviceCost", labelKey: "vehicle.serviceCost" },
    text("serviceProvider", "vehicle.serviceProvider"),
    text("issuedTo", "keys.issuedTo"),
    { kind: "date", name: "issuedAt", labelKey: "keys.issuedAt" },
    { kind: "date", name: "returnedAt", labelKey: "keys.returnedAt" },
    { kind: "textarea", name: "notes", labelKey: "common.notes", span: 2 },
  ],
  searchOf: (tool) =>
    [
      tool.number,
      tool.title,
      tool.toolNumber,
      tool.serial,
      tool.issuedTo,
      tool.fuelType,
      tool.licenseRequirements,
    ]
      .filter(Boolean)
      .join(" "),
};

const visitorsConfig: ModuleConfig<"visitors"> = {
  collection: "visitors",
  titleOf: (visitor) => visitor.visitorName || visitor.company || visitor.number,
  statusField: "status",
  statusOptions: VISITOR_STATUS_OPTIONS,
  fields: [
    text("visitorName", "visitor.name", { required: true, span: 2 }),
    text("company", "visitor.company"),
    text("purpose", "visitor.purpose"),
    { kind: "date", name: "checkIn", labelKey: "visitor.checkIn" },
    { kind: "date", name: "checkOut", labelKey: "visitor.checkOut" },
    { kind: "select", name: "status", labelKey: "common.status", options: VISITOR_STATUS_OPTIONS, filter: true, advanced: true },
    { kind: "tel", name: "phone", labelKey: "common.phone", advanced: true },
    { kind: "email", name: "email", labelKey: "common.email", advanced: true },
    { kind: "relation", name: "propertyId", labelKey: "module.properties.singular", collection: "properties", filter: true },
    { kind: "relation", name: "buildingId", labelKey: "module.buildings.singular", collection: "buildings", filter: true, advanced: true },
    { kind: "relation", name: "hostUserId", labelKey: "visitor.host", collection: "users", advanced: true },
    text("vehiclePlate", "visitor.vehiclePlate", { advanced: true }),
    text("badge", "visitor.badge", { advanced: true }),
    { kind: "textarea", name: "notes", labelKey: "common.notes", span: 2 },
  ],
  searchOf: (visitor) =>
    [visitor.number, visitor.visitorName, visitor.company, visitor.phone, visitor.vehiclePlate, visitor.purpose]
      .filter(Boolean)
      .join(" "),
};

const parkingConfig: ModuleConfig<"parking"> = {
  collection: "parking",
  titleOf: (space) => space.title || space.code || space.number,
  statusField: "status",
  statusOptions: PARKING_STATUS_OPTIONS,
  fields: [
    text("title", "common.title", { required: true, span: 2 }),
    text("code", "parking.code"),
    { kind: "select", name: "status", labelKey: "common.status", options: PARKING_STATUS_OPTIONS, filter: true },
    { kind: "relation", name: "propertyId", labelKey: "module.properties.singular", collection: "properties", filter: true },
    { kind: "relation", name: "buildingId", labelKey: "module.buildings.singular", collection: "buildings", filter: true },
    text("location", "parking.location"),
    text("type", "parking.type"),
    text("assignedTo", "parking.assignedTo"),
    text("plate", "parking.plate"),
    { kind: "date", name: "validFrom", labelKey: "parking.validFrom" },
    { kind: "date", name: "validUntil", labelKey: "parking.validUntil" },
    { kind: "textarea", name: "notes", labelKey: "common.notes", span: 2 },
  ],
  searchOf: (space) =>
    [space.number, space.title, space.code, space.location, space.assignedTo, space.plate]
      .filter(Boolean)
      .join(" "),
};

const wasteConfig: ModuleConfig<"waste"> = {
  collection: "waste",
  titleOf: (entry) => entry.title || entry.wasteType || entry.number,
  statusField: "status",
  statusOptions: WASTE_STATUS_OPTIONS,
  fields: [
    text("title", "common.title", { required: true, span: 2 }),
    { kind: "select", name: "wasteType", labelKey: "waste.type", options: WASTE_TYPE_OPTIONS, filter: true },
    { kind: "select", name: "status", labelKey: "common.status", options: WASTE_STATUS_OPTIONS, filter: true },
    { kind: "relation", name: "propertyId", labelKey: "module.properties.singular", collection: "properties", filter: true },
    { kind: "relation", name: "buildingId", labelKey: "module.buildings.singular", collection: "buildings", filter: true },
    text("location", "waste.location"),
    text("container", "waste.container"),
    { kind: "relation", name: "supplierId", labelKey: "module.suppliers.singular", collection: "suppliers" },
    text("interval", "waste.interval"),
    { kind: "date", name: "nextPickup", labelKey: "waste.nextPickup" },
    { kind: "relation", name: "responsibleId", labelKey: "user.assignee", collection: "users" },
    { kind: "textarea", name: "notes", labelKey: "common.notes", span: 2 },
  ],
  searchOf: (entry) =>
    [entry.number, entry.title, entry.wasteType, entry.location, entry.container]
      .filter(Boolean)
      .join(" "),
};

const stockConfig: ModuleConfig<"stock"> = {
  collection: "stock",
  titleOf: (item) => item.title || item.articleNumber || item.number,
  fields: [
    text("title", "stock.material", { required: true, span: 2 }),
    text("articleNumber", "stock.articleNumber"),
    { kind: "number", name: "quantity", labelKey: "stock.quantity" },
    { kind: "number", name: "minQuantity", labelKey: "stock.minQuantity" },
    text("unit", "stock.unit"),
    text("location", "stock.location"),
    {
      kind: "relation",
      name: "supplierId",
      labelKey: "module.suppliers.singular",
      collection: "suppliers",
      filter: true,
    },
    { kind: "number", name: "price", labelKey: "stock.price" },
    { kind: "textarea", name: "notes", labelKey: "common.notes", span: 2 },
  ],
  searchOf: (item) =>
    [item.number, item.title, item.articleNumber, item.location]
      .filter(Boolean)
      .join(" "),
};

const hazardsConfig: ModuleConfig<"hazards"> = {
  collection: "hazards",
  titleOf: (hazard) => hazard.name || hazard.productName || hazard.number,
  statusField: "status",
  statusOptions: HAZARD_STATUS_OPTIONS,
  fields: [
    text("name", "hazard.name", { required: true, span: 2 }),
    text("productName", "hazard.productName"),
    text("manufacturer", "hazard.manufacturer"),
    {
      kind: "select",
      name: "status",
      labelKey: "common.status",
      options: HAZARD_STATUS_OPTIONS,
      filter: true,
    },
    { kind: "number", name: "quantity", labelKey: "hazard.quantity" },
    text("unit", "hazard.unit"),
    { kind: "relation", name: "propertyId", labelKey: "module.properties.singular", collection: "properties", filter: true },
    text("storageLocation", "hazard.storageLocation"),
    { kind: "date", name: "expiryDate", labelKey: "hazard.expiryDate" },
    { kind: "pictograms", name: "hazardPictograms", labelKey: "hazard.pictograms", span: 2 },
    { kind: "files", name: "safetySheets", labelKey: "hazard.safetyDataSheet", span: 2 },
    { kind: "files", name: "instructionFiles", labelKey: "hazard.operatingInstructions", span: 2 },
    { kind: "textarea", name: "notes", labelKey: "common.notes", span: 2 },
  ],
  searchOf: (hazard) =>
    [
      hazard.number,
      hazard.name,
      hazard.productName,
      hazard.category,
      hazard.manufacturer,
      hazard.casNumber,
      hazard.unNumber,
      hazard.storageLocation,
      hazard.responsibleId,
    ]
      .filter(Boolean)
      .join(" "),
};

const outdoorAreasConfig: ModuleConfig<"outdoorAreas"> = {
  collection: "outdoorAreas",
  titleOf: (area) => area.name || area.location || area.number,
  statusField: "status",
  statusOptions: OUTDOOR_AREA_STATUS_OPTIONS,
  fields: [
    text("name", "outdoor.name", { required: true, span: 2 }),
    { kind: "select", name: "type", labelKey: "outdoor.typeLabel", options: OUTDOOR_AREA_TYPE_OPTIONS, filter: true },
    { kind: "select", name: "status", labelKey: "common.status", options: OUTDOOR_AREA_STATUS_OPTIONS, filter: true },
    { kind: "relation", name: "propertyId", labelKey: "module.properties.singular", collection: "properties", filter: true },
    { kind: "relation", name: "buildingId", labelKey: "module.buildings.singular", collection: "buildings", parentValueField: "propertyId", parentKey: "propertyId", filter: true },
    text("location", "outdoor.location"),
    { kind: "number", name: "area", labelKey: "outdoor.area" },
    { kind: "number", name: "quantity", labelKey: "outdoor.quantity" },
    text("plantSpecies", "outdoor.plantSpecies", { span: 2 }),
    { kind: "relation", name: "irrigationAssetId", labelKey: "outdoor.irrigation", collection: "assets" },
    { kind: "relation", name: "responsibleId", labelKey: "outdoor.responsible", collection: "users", filter: true },
    text("careInterval", "outdoor.careInterval"),
    { kind: "date", name: "lastCareDate", labelKey: "outdoor.lastCareDate" },
    { kind: "date", name: "nextCareDate", labelKey: "outdoor.nextCareDate" },
    { kind: "textarea", name: "seasonalTasks", labelKey: "outdoor.seasonalTasks", span: 2 },
    { kind: "textarea", name: "description", labelKey: "common.description", span: 2 },
    { kind: "textarea", name: "notes", labelKey: "common.notes", span: 2 },
  ],
  searchOf: (area) =>
    [area.number, area.name, area.type, area.location, area.plantSpecies, area.seasonalTasks]
      .filter(Boolean)
      .join(" "),
};

const winterChecksConfig: ModuleConfig<"winterchecks"> = {
  collection: "winterchecks",
  titleOf: (check) => check.title || check.zone || check.number,
  statusField: "status",
  statusOptions: RCD_STATUS_OPTIONS,
  fields: [
    text("title", "common.title", { required: true, span: 2 }),
    {
      kind: "select",
      name: "kind",
      labelKey: "winter.kindLabel",
      options: WINTER_KIND_OPTIONS,
      filter: true,
    },
    {
      kind: "select",
      name: "status",
      labelKey: "common.status",
      options: RCD_STATUS_OPTIONS,
      filter: true,
    },
    {
      kind: "relation",
      name: "propertyId",
      labelKey: "module.properties.singular",
      collection: "properties",
      filter: true,
    },
    {
      kind: "relation",
      name: "outdoorAreaId",
      labelKey: "module.outdoorAreas.singular",
      collection: "outdoorAreas",
      parentValueField: "propertyId",
      parentKey: "propertyId",
      filter: true,
    },
    text("zone", "winter.zone"),
    { kind: "date", name: "date", labelKey: "winter.date" },
    text("time", "winter.time"),
    text("weather", "winter.weather"),
    text("work", "winter.work", { span: 2 }),
    {
      kind: "relation",
      name: "materialStockId",
      labelKey: "winter.material",
      collection: "stock",
    },
    { kind: "number", name: "quantity", labelKey: "winter.quantity" },
    text("inspector", "fire.inspector"),
    {
      kind: "relation",
      name: "assigneeUserId",
      labelKey: "fire.responsible",
      collection: "users",
    },
    { kind: "date", name: "nextCheck", labelKey: "winter.nextCheck" },
    { kind: "textarea", name: "remarks", labelKey: "winter.remarks", span: 2 },
    { kind: "textarea", name: "notes", labelKey: "common.notes", span: 2 },
  ],
  searchOf: (check) =>
    [check.number, check.title, check.zone, check.weather, check.work, check.inspector]
      .filter(Boolean)
      .join(" "),
};

const contractsConfig: ModuleConfig<"contracts"> = {
  collection: "contracts",
  titleOf: (contract) => contract.title || contract.partner || contract.number,
  statusField: "status",
  statusOptions: CONTRACT_STATUS_OPTIONS,
  fields: [
    text("title", "common.title", { required: true, span: 2 }),
    text("partner", "contracts.partner", { required: true }),
    {
      kind: "select",
      name: "type",
      labelKey: "contracts.type",
      options: CONTRACT_TYPE_OPTIONS,
      filter: true,
    },
    text("contractNumber", "contracts.contractNumber"),
    {
      kind: "select",
      name: "status",
      labelKey: "common.status",
      options: CONTRACT_STATUS_OPTIONS,
      filter: true,
    },
    { kind: "date", name: "start", labelKey: "contracts.start" },
    { kind: "date", name: "end", labelKey: "contracts.end" },
    {
      kind: "select",
      name: "noticeMonths",
      labelKey: "contracts.notice",
      options: NOTICE_PERIOD_OPTIONS,
    },
    { kind: "money", name: "cost", labelKey: "contracts.cost" },
    {
      kind: "relation",
      name: "supplierId",
      labelKey: "module.suppliers.singular",
      collection: "suppliers",
      filter: true,
    },
    {
      kind: "relation",
      name: "customerId",
      labelKey: "module.customers.singular",
      collection: "customers",
    },
    {
      kind: "relation",
      name: "propertyId",
      labelKey: "contracts.location",
      collection: "properties",
      filter: true,
    },
    {
      kind: "relation",
      name: "buildingId",
      labelKey: "module.buildings.singular",
      collection: "buildings",
      parentValueField: "propertyId",
      parentKey: "propertyId",
    },
    { kind: "textarea", name: "notes", labelKey: "common.notes", span: 2 },
  ],
  searchOf: (contract) =>
    [contract.number, contract.title, contract.partner, contract.contractNumber]
      .filter(Boolean)
      .join(" "),
};

const damagesConfig: ModuleConfig<"damages"> = {
  collection: "damages",
  titleOf: (damage) => damage.title || damage.number,
  statusField: "status",
  statusOptions: DAMAGE_STATUS_OPTIONS,
  fields: [
    text("title", "common.title", { required: true, span: 2 }),
    {
      kind: "select",
      name: "status",
      advanced: true,
      labelKey: "common.status",
      options: DAMAGE_STATUS_OPTIONS,
      filter: true,
    },
    {
      kind: "select",
      name: "priority",
      labelKey: "common.priority",
      options: PRIORITY_OPTIONS,
      filter: true,
    },
    { kind: "date", name: "reportedAt", labelKey: "common.date" },
    {
      kind: "relation",
      name: "propertyId",
      labelKey: "module.properties.singular",
      collection: "properties",
      filter: true,
    },
    {
      kind: "relation",
      name: "buildingId",
      labelKey: "module.buildings.singular",
      collection: "buildings",
      parentValueField: "propertyId",
      parentKey: "propertyId",
    },
    {
      kind: "relation",
      name: "roomId",
      labelKey: "module.rooms.singular",
      collection: "rooms",
      parentValueField: "buildingId",
      parentKey: "buildingId",
    },
    {
      kind: "relation",
      name: "assetId",
      advanced: true,
      labelKey: "module.assets.singular",
      collection: "assets",
    },
    {
      kind: "relation",
      name: "outdoorAreaId",
      advanced: true,
      labelKey: "module.outdoorAreas.singular",
      collection: "outdoorAreas",
    },
    {
      kind: "relation",
      name: "vehicleId",
      advanced: true,
      labelKey: "module.vehicles.singular",
      collection: "vehicles",
    },
    {
      kind: "relation",
      name: "toolId",
      advanced: true,
      labelKey: "module.tools.singular",
      collection: "tools",
    },
    text("reportedBy", "common.author", { advanced: true }),
    text("reporterContact", "damage.reporterContact", { advanced: true }),
    {
      kind: "relation",
      name: "reportedById",
      advanced: true,
      labelKey: "user.reporter",
      collection: "users",
    },
    {
      kind: "relation",
      name: "assigneeUserId",
      advanced: true,
      labelKey: "user.assignee",
      collection: "users",
      filter: true,
    },
    text("assigneeTeam", "user.team", { advanced: true }),
    { kind: "money", name: "estimatedCost", labelKey: "common.amount", advanced: true },
    { kind: "switch", name: "insuranceCase", labelKey: "common.type", advanced: true },
    {
      kind: "textarea",
      name: "description",
      labelKey: "common.description",
      span: 2,
    },
  ],
  searchOf: (damage) =>
    [damage.number, damage.title, damage.description, damage.reportedBy]
      .filter(Boolean)
      .join(" "),
};

const ticketsConfig: ModuleConfig<"tickets"> = {
  collection: "tickets",
  titleOf: (ticket) => ticket.title || ticket.number,
  statusField: "status",
  statusOptions: TICKET_STATUS_OPTIONS,
  fields: [
    text("title", "common.title", { required: true, span: 2 }),
    {
      kind: "select",
      name: "category",
      labelKey: "common.category",
      options: TICKET_CATEGORY_OPTIONS,
      filter: true,
    },
    {
      kind: "select",
      name: "status",
      labelKey: "common.status",
      options: TICKET_STATUS_OPTIONS,
      filter: true,
    },
    {
      kind: "select",
      name: "priority",
      labelKey: "common.priority",
      options: PRIORITY_OPTIONS,
      filter: true,
    },
    {
      kind: "relation",
      name: "customerId",
      labelKey: "module.customers.singular",
      collection: "customers",
      filter: true,
    },
    {
      kind: "relation",
      name: "organizationId",
      labelKey: "module.organizations.singular",
      collection: "organizations",
    },
    {
      kind: "relation",
      name: "siteId",
      labelKey: "module.sites.singular",
      collection: "sites",
    },
    {
      kind: "relation",
      name: "propertyId",
      labelKey: "module.properties.singular",
      collection: "properties",
      filter: true,
    },
    {
      kind: "relation",
      name: "buildingId",
      labelKey: "module.buildings.singular",
      collection: "buildings",
      parentValueField: "propertyId",
      parentKey: "propertyId",
    },
    {
      kind: "relation",
      name: "roomId",
      labelKey: "module.rooms.singular",
      collection: "rooms",
      parentValueField: "buildingId",
      parentKey: "buildingId",
    },
    {
      kind: "relation",
      name: "assetId",
      labelKey: "module.assets.singular",
      collection: "assets",
    },
    text("reportedBy", "common.author"),
    {
      kind: "relation",
      name: "reportedById",
      labelKey: "user.reporter",
      collection: "users",
    },
    {
      kind: "relation",
      name: "assigneeUserId",
      labelKey: "user.assignee",
      collection: "users",
      filter: true,
    },
    { kind: "date", name: "reportedAt", labelKey: "common.date" },
    { kind: "date", name: "dueDate", labelKey: "common.dueDate" },
    {
      kind: "relation",
      name: "orderId",
      labelKey: "module.orders.singular",
      collection: "orders",
    },
    {
      kind: "relation",
      name: "damageId",
      labelKey: "module.damages.singular",
      collection: "damages",
    },
    {
      kind: "relation",
      name: "maintenanceId",
      labelKey: "module.maintenances.singular",
      collection: "maintenances",
    },
    {
      kind: "relation",
      name: "reportId",
      labelKey: "module.reports.singular",
      collection: "reports",
    },
    {
      kind: "textarea",
      name: "description",
      labelKey: "common.description",
      span: 2,
    },
  ],
  searchOf: (ticket) =>
    [ticket.number, ticket.title, ticket.description, ticket.reportedBy]
      .filter(Boolean)
      .join(" "),
};

const reportsConfig: ModuleConfig<"reports"> = {
  collection: "reports",
  titleOf: (report) => report.title || report.number,
  statusField: "status",
  statusOptions: REPORT_STATUS_OPTIONS,
  fields: [
    text("title", "common.title", { required: true, span: 2 }),
    {
      kind: "select",
      name: "type",
      labelKey: "common.type",
      options: REPORT_TYPE_OPTIONS,
      filter: true,
    },
    {
      kind: "select",
      name: "status",
      advanced: true,
      labelKey: "common.status",
      options: REPORT_STATUS_OPTIONS,
      filter: true,
    },
    { kind: "date", name: "date", labelKey: "common.date" },
    text("author", "common.author", { advanced: true }),
    { kind: "number", name: "hourlyRate", labelKey: "settings.hourlyRate", advanced: true },
    {
      kind: "relation",
      name: "customerId",
      advanced: true,
      labelKey: "module.customers.singular",
      collection: "customers",
      filter: true,
    },
    {
      kind: "relation",
      name: "propertyId",
      labelKey: "module.properties.singular",
      collection: "properties",
    },
    {
      kind: "relation",
      name: "buildingId",
      labelKey: "module.buildings.singular",
      collection: "buildings",
      parentValueField: "propertyId",
      parentKey: "propertyId",
    },
    {
      kind: "relation",
      name: "roomId",
      labelKey: "module.rooms.singular",
      collection: "rooms",
      parentValueField: "buildingId",
      parentKey: "buildingId",
    },
    {
      kind: "relation",
      name: "assetId",
      advanced: true,
      labelKey: "module.assets.singular",
      collection: "assets",
    },
    {
      kind: "relation",
      name: "vehicleId",
      advanced: true,
      labelKey: "module.vehicles.singular",
      collection: "vehicles",
    },
    {
      kind: "relation",
      name: "toolId",
      advanced: true,
      labelKey: "module.tools.singular",
      collection: "tools",
    },
    {
      kind: "relation",
      name: "orderId",
      advanced: true,
      labelKey: "module.orders.singular",
      collection: "orders",
    },
    text("workStart", "work.start"),
    text("workEnd", "work.end"),
    { kind: "number", name: "breakMinutes", labelKey: "work.break", advanced: true },
    { kind: "switch", name: "sharedWithCustomer", labelKey: "portal.shared", advanced: true },
    { kind: "textarea", name: "summary", labelKey: "common.summary", span: 2 },
    {
      kind: "textarea",
      name: "workDescription",
      labelKey: "report.work",
      span: 2,
    },
  ],
  searchOf: (report) =>
    [report.number, report.title, report.summary, report.author]
      .filter(Boolean)
      .join(" "),
};

const quotesConfig: ModuleConfig<"quotes"> = {
  collection: "quotes",
  titleOf: (quote) => quote.title || quote.number,
  statusField: "status",
  statusOptions: QUOTE_STATUS_OPTIONS,
  fields: [
    text("title", "common.title", { required: true, span: 2 }),
    {
      kind: "select",
      name: "status",
      labelKey: "common.status",
      options: QUOTE_STATUS_OPTIONS,
      filter: true,
    },
    {
      kind: "relation",
      name: "customerId",
      labelKey: "module.customers.singular",
      collection: "customers",
      required: true,
      filter: true,
    },
    {
      kind: "relation",
      name: "propertyId",
      labelKey: "module.properties.singular",
      collection: "properties",
    },
    { kind: "date", name: "date", labelKey: "common.date" },
    { kind: "date", name: "validUntil", labelKey: "invoice.validUntil" },
    {
      kind: "textarea",
      name: "introText",
      labelKey: "offer.introText",
      span: 2,
    },
  ],
  searchOf: (quote) => [quote.number, quote.title].filter(Boolean).join(" "),
};

const invoicesConfig: ModuleConfig<"invoices"> = {
  collection: "invoices",
  titleOf: (invoice) => invoice.title || invoice.number,
  statusField: "status",
  statusOptions: INVOICE_STATUS_OPTIONS,
  fields: [
    text("title", "common.title", { required: true, span: 2 }),
    {
      kind: "select",
      name: "status",
      labelKey: "common.status",
      options: INVOICE_STATUS_OPTIONS,
      filter: true,
    },
    {
      kind: "relation",
      name: "customerId",
      labelKey: "module.customers.singular",
      collection: "customers",
      required: true,
      filter: true,
    },
    {
      kind: "relation",
      name: "propertyId",
      labelKey: "module.properties.singular",
      collection: "properties",
    },
    { kind: "date", name: "date", labelKey: "common.date" },
    { kind: "date", name: "dueDate", labelKey: "invoice.dueDate" },
    {
      kind: "relation",
      name: "orderId",
      labelKey: "module.orders.singular",
      collection: "orders",
    },
    {
      kind: "relation",
      name: "quoteId",
      labelKey: "module.quotes.singular",
      collection: "quotes",
    },
    {
      kind: "relation",
      name: "reportId",
      labelKey: "module.reports.singular",
      collection: "reports",
    },
    {
      kind: "relation",
      name: "supplierId",
      labelKey: "module.suppliers.singular",
      collection: "suppliers",
      filter: true,
    },
    {
      kind: "select",
      name: "category",
      labelKey: "common.category",
      options: INVOICE_CATEGORY_OPTIONS,
      filter: true,
    },
    { kind: "textarea", name: "notes", labelKey: "invoice.remarks", span: 2 },
  ],
  searchOf: (invoice) =>
    [invoice.number, invoice.title, invoice.notes].filter(Boolean).join(" "),
};

/** Der naechste Termin eines Plans liegt nie vor dem Startdatum. */
const withNextCleaning = (values: FormValues): FormValues => {
  const start = asString(values.startDate);
  if (!start) return values;
  const next = asString(values.nextDate);
  return next && next >= start ? values : { ...values, nextDate: start };
};

const cleaningAreasConfig: ModuleConfig<"cleaningareas"> = {
  collection: "cleaningareas",
  titleOf: (area) => area.name || area.number,
  statusField: "status",
  statusOptions: ACTIVE_OPTIONS,
  fields: [
    text("name", "cleaning.areaName", { required: true, span: 2 }),
    {
      kind: "select",
      name: "type",
      labelKey: "cleaning.areaTypeLabel",
      options: CLEANING_AREA_TYPE_OPTIONS,
      filter: true,
    },
    {
      kind: "select",
      name: "status",
      labelKey: "common.status",
      options: ACTIVE_OPTIONS,
      filter: true,
    },
    {
      kind: "relation",
      name: "propertyId",
      labelKey: "module.properties.singular",
      collection: "properties",
      filter: true,
    },
    {
      kind: "relation",
      name: "buildingId",
      labelKey: "module.buildings.singular",
      collection: "buildings",
      parentValueField: "propertyId",
      parentKey: "propertyId",
      filter: true,
    },
    {
      kind: "relation",
      name: "roomId",
      labelKey: "module.rooms.singular",
      collection: "rooms",
      parentValueField: "buildingId",
      parentKey: "buildingId",
    },
    text("location", "cleaning.location"),
    { kind: "number", name: "area", labelKey: "cleaning.areaSize" },
    text("floorCovering", "cleaning.floorCovering"),
    { kind: "number", name: "minutesPer100m2", labelKey: "cleaning.minutesPer100m2" },
    {
      kind: "relation",
      name: "responsibleId",
      labelKey: "cleaning.responsible",
      collection: "cleaners",
      filter: true,
    },
    {
      kind: "textarea",
      name: "description",
      labelKey: "common.description",
      span: 2,
    },
    { kind: "textarea", name: "notes", labelKey: "common.notes", span: 2 },
  ],
  searchOf: (area) =>
    [area.number, area.name, area.location, area.description]
      .filter(Boolean)
      .join(" "),
};

const cleanersConfig: ModuleConfig<"cleaners"> = {
  collection: "cleaners",
  titleOf: (cleaner) =>
    [cleaner.firstName, cleaner.name].filter(Boolean).join(" ") ||
    cleaner.number,
  statusField: "status",
  statusOptions: ACTIVE_OPTIONS,
  fields: [
    text("firstName", "customer.firstName"),
    text("name", "customer.lastName", { required: true }),
    {
      kind: "select",
      name: "role",
      labelKey: "cleaning.roleLabel",
      options: CLEANER_ROLE_OPTIONS,
      filter: true,
    },
    {
      kind: "select",
      name: "status",
      labelKey: "common.status",
      options: ACTIVE_OPTIONS,
      filter: true,
    },
    { kind: "tel", name: "phone", labelKey: "common.phone" },
    { kind: "tel", name: "mobile", labelKey: "common.mobile" },
    { kind: "email", name: "email", labelKey: "common.email" },
    {
      kind: "relation",
      name: "supplierId",
      labelKey: "cleaning.company",
      collection: "suppliers",
      filter: true,
    },
    { kind: "number", name: "hourlyRate", labelKey: "settings.hourlyRate" },
    { kind: "textarea", name: "notes", labelKey: "common.notes", span: 2 },
  ],
  searchOf: (cleaner) =>
    [
      cleaner.number,
      cleaner.firstName,
      cleaner.name,
      cleaner.email,
      cleaner.phone,
    ]
      .filter(Boolean)
      .join(" "),
};

const cleaningPlansConfig: ModuleConfig<"cleaningplans"> = {
  collection: "cleaningplans",
  titleOf: (plan) => plan.title || plan.number,
  statusField: "status",
  statusOptions: CLEANING_PLAN_STATUS_OPTIONS,
  fields: [
    text("title", "common.title", { required: true, span: 2 }),
    {
      kind: "relation",
      name: "areaId",
      labelKey: "module.cleaningareas.singular",
      collection: "cleaningareas",
      required: true,
      filter: true,
    },
    {
      kind: "select",
      name: "status",
      labelKey: "common.status",
      options: CLEANING_PLAN_STATUS_OPTIONS,
      filter: true,
    },
    {
      kind: "select",
      name: "interval",
      labelKey: "cleaning.intervalLabel",
      options: CLEANING_INTERVAL_OPTIONS,
      filter: true,
    },
    text("tour", "cleaning.tour"),
    { kind: "number", name: "tourOrder", labelKey: "cleaning.tourOrder" },
    { kind: "number", name: "durationMinutes", labelKey: "cleaning.durationMinutes" },
    {
      kind: "number",
      name: "intervalDays",
      labelKey: "cleaning.intervalDays",
      visibleWhen: (values) => values.interval === "custom",
    },
    {
      kind: "relation",
      name: "cleanerId",
      labelKey: "cleaning.assignee",
      collection: "cleaners",
      filter: true,
    },
    {
      kind: "relation",
      name: "responsibleId",
      labelKey: "cleaning.responsible",
      collection: "cleaners",
    },
    {
      kind: "relation",
      name: "assigneeUserId",
      labelKey: "user.assignee",
      collection: "users",
      filter: true,
    },
    text("assigneeTeam", "user.team"),
    {
      kind: "date",
      name: "startDate",
      labelKey: "cleaning.startDate",
      applyChange: (value, values) =>
        withNextCleaning({ ...values, startDate: value }),
    },
    { kind: "date", name: "nextDate", labelKey: "cleaning.nextDate" },
    text("timeStart", "cleaning.timeStart"),
    { kind: "textarea", name: "notes", labelKey: "common.notes", span: 2 },
  ],
  searchOf: (plan) =>
    [plan.number, plan.title, plan.notes].filter(Boolean).join(" "),
};

const cleaningTasksConfig: ModuleConfig<"cleaningtasks"> = {
  collection: "cleaningtasks",
  titleOf: (task) => task.title || task.number,
  statusField: "status",
  statusOptions: CLEANING_TASK_STATUS_OPTIONS,
  fields: [
    text("title", "common.title", { required: true, span: 2 }),
    {
      kind: "select",
      name: "status",
      labelKey: "common.status",
      options: CLEANING_TASK_STATUS_OPTIONS,
      filter: true,
    },
    { kind: "date", name: "date", labelKey: "common.date" },
    {
      kind: "relation",
      name: "areaId",
      labelKey: "module.cleaningareas.singular",
      collection: "cleaningareas",
      filter: true,
    },
    {
      kind: "relation",
      name: "cleanerId",
      labelKey: "cleaning.assignee",
      collection: "cleaners",
      filter: true,
    },
    {
      kind: "relation",
      name: "responsibleId",
      labelKey: "cleaning.responsible",
      collection: "cleaners",
    },
    {
      kind: "relation",
      name: "assigneeUserId",
      labelKey: "user.assignee",
      collection: "users",
      filter: true,
    },
    text("assigneeTeam", "user.team"),
    {
      kind: "relation",
      name: "propertyId",
      labelKey: "module.properties.singular",
      collection: "properties",
    },
    {
      kind: "relation",
      name: "buildingId",
      labelKey: "module.buildings.singular",
      collection: "buildings",
      parentValueField: "propertyId",
      parentKey: "propertyId",
    },
    {
      kind: "relation",
      name: "roomId",
      labelKey: "module.rooms.singular",
      collection: "rooms",
      parentValueField: "buildingId",
      parentKey: "buildingId",
    },
    {
      kind: "relation",
      name: "planId",
      labelKey: "module.cleaningplans.singular",
      collection: "cleaningplans",
    },
    text("workStart", "work.start"),
    text("workEnd", "work.end"),
    { kind: "number", name: "breakMinutes", labelKey: "work.break" },
    { kind: "number", name: "hourlyRate", labelKey: "settings.hourlyRate" },
    { kind: "textarea", name: "notes", labelKey: "cleaning.remarks", span: 2 },
  ],
  searchOf: (task) =>
    [task.number, task.title, task.notes].filter(Boolean).join(" "),
};

const cleaningChecksConfig: ModuleConfig<"cleaningchecks"> = {
  collection: "cleaningchecks",
  titleOf: (check) => check.title || check.number,
  statusField: "result",
  statusOptions: CLEANING_CHECK_RESULT_OPTIONS,
  fields: [
    text("title", "common.title", { required: true, span: 2 }),
    {
      kind: "select",
      name: "result",
      labelKey: "cleaning.result",
      options: CLEANING_CHECK_RESULT_OPTIONS,
      filter: true,
    },
    { kind: "date", name: "date", labelKey: "common.date" },
    {
      kind: "relation",
      name: "areaId",
      labelKey: "module.cleaningareas.singular",
      collection: "cleaningareas",
      filter: true,
    },
    {
      kind: "relation",
      name: "taskId",
      labelKey: "module.cleaningtasks.singular",
      collection: "cleaningtasks",
    },
    {
      kind: "relation",
      name: "inspectorId",
      labelKey: "cleaning.inspector",
      collection: "cleaners",
      filter: true,
    },
    text("inspector", "cleaning.inspectorName"),
    { kind: "number", name: "rating", labelKey: "cleaning.rating" },
    {
      kind: "textarea",
      name: "measures",
      labelKey: "cleaning.measures",
      span: 2,
    },
    { kind: "textarea", name: "notes", labelKey: "common.notes", span: 2 },
  ],
  searchOf: (check) =>
    [check.number, check.title, check.inspector, check.measures]
      .filter(Boolean)
      .join(" "),
};

const cleaningComplaintsConfig: ModuleConfig<"cleaningcomplaints"> = {
  collection: "cleaningcomplaints",
  titleOf: (complaint) => complaint.title || complaint.number,
  statusField: "status",
  statusOptions: CLEANING_COMPLAINT_STATUS_OPTIONS,
  fields: [
    text("title", "common.title", { required: true, span: 2 }),
    {
      kind: "select",
      name: "status",
      labelKey: "common.status",
      options: CLEANING_COMPLAINT_STATUS_OPTIONS,
      filter: true,
    },
    {
      kind: "select",
      name: "priority",
      labelKey: "common.priority",
      options: PRIORITY_OPTIONS,
      filter: true,
    },
    {
      kind: "relation",
      name: "areaId",
      labelKey: "module.cleaningareas.singular",
      collection: "cleaningareas",
      filter: true,
    },
    {
      kind: "relation",
      name: "taskId",
      labelKey: "module.cleaningtasks.singular",
      collection: "cleaningtasks",
    },
    {
      kind: "relation",
      name: "customerId",
      labelKey: "module.customers.singular",
      collection: "customers",
    },
    {
      kind: "relation",
      name: "propertyId",
      labelKey: "module.properties.singular",
      collection: "properties",
    },
    {
      kind: "relation",
      name: "buildingId",
      labelKey: "module.buildings.singular",
      collection: "buildings",
      parentValueField: "propertyId",
      parentKey: "propertyId",
    },
    {
      kind: "relation",
      name: "roomId",
      labelKey: "module.rooms.singular",
      collection: "rooms",
      parentValueField: "buildingId",
      parentKey: "buildingId",
    },
    text("reportedBy", "cleaning.reportedBy"),
    { kind: "date", name: "reportedAt", labelKey: "cleaning.reportedAt" },
    {
      kind: "relation",
      name: "assignedId",
      labelKey: "cleaning.assignee",
      collection: "cleaners",
      filter: true,
    },
    { kind: "date", name: "resolvedAt", labelKey: "cleaning.resolvedAt" },
    {
      kind: "textarea",
      name: "description",
      labelKey: "common.description",
      span: 2,
    },
    {
      kind: "textarea",
      name: "resolution",
      labelKey: "cleaning.resolution",
      span: 2,
    },
  ],
  searchOf: (complaint) =>
    [
      complaint.number,
      complaint.title,
      complaint.description,
      complaint.reportedBy,
    ]
      .filter(Boolean)
      .join(" "),
};

const usersConfig: ModuleConfig<"users"> = {
  collection: "users",
  titleOf: (user) => user.name || user.email || user.number,
  statusField: "status",
  statusOptions: USER_STATUS_OPTIONS,
  fields: [
    text("name", "common.name", { required: true, span: 2 }),
    { kind: "email", name: "email", labelKey: "common.email" },
    { kind: "tel", name: "phone", labelKey: "common.phone" },
    {
      kind: "select",
      name: "role",
      labelKey: "settings.role",
      options: USER_ROLE_OPTIONS,
      filter: true,
    },
    {
      kind: "select",
      name: "status",
      labelKey: "common.status",
      options: USER_STATUS_OPTIONS,
      filter: true,
    },
    text("team", "user.team"),
    { kind: "number", name: "hourlyRate", labelKey: "settings.hourlyRate" },
    { kind: "textarea", name: "notes", labelKey: "common.notes", span: 2 },
  ],
  searchOf: (user) =>
    [user.number, user.name, user.email, user.team, user.role]
      .filter(Boolean)
      .join(" "),
};

/**
 * Aktivitaetshistorie.
 *
 * Die Eintraege entstehen nur durch die Anwendung; die Felder sind deshalb
 * ausschliesslich zur Anzeige beschrieben.
 */
const activitiesConfig: ModuleConfig<"activities"> = {
  collection: "activities",
  titleOf: (activity) =>
    activity.entityTitle || activity.entityNumber || activity.number,
  fields: [
    text("entityTitle", "common.title", { span: 2 }),
    text("userName", "activity.user"),
    { kind: "text", name: "entityNumber", labelKey: "common.number" },
  ],
  searchOf: (activity) =>
    [
      activity.entityNumber,
      activity.entityTitle,
      activity.userName,
      activity.module,
    ]
      .filter(Boolean)
      .join(" "),
};

const privateNotesConfig: ModuleConfig<"privateNotes"> = {
  collection: "privateNotes",
  titleOf: (note) => note.title || note.number,
  fields: [],
  searchOf: (note) => [note.title, note.content, note.folder].join(" "),
};

const privateFilesConfig: ModuleConfig<"privateFiles"> = {
  collection: "privateFiles",
  titleOf: (file) => file.name || file.number,
  fields: [],
  searchOf: (file) => [file.name, file.folder, file.mimeType].join(" "),
};

const oncallPeriodsConfig: ModuleConfig<"oncallperiods"> = {
  collection: "oncallperiods",
  titleOf: (period) => period.title || period.number,
  fields: [
    text("title", "common.title", { span: 2 }),
    {
      kind: "relation",
      name: "assigneeUserId",
      labelKey: "oncall.assignee",
      collection: "users",
      required: true,
      filter: true,
    },
    {
      kind: "relation",
      name: "deputyUserId",
      labelKey: "oncall.deputy",
      collection: "users",
    },
    text("startAt", "oncall.startAt", { required: true }),
    text("endAt", "oncall.endAt", { required: true }),
  ],
  searchOf: (period) => [period.number, period.title].filter(Boolean).join(" "),
};

const oncallIncidentsConfig: ModuleConfig<"oncallincidents"> = {
  collection: "oncallincidents",
  titleOf: (incident) => incident.title || incident.number,
  statusField: "status",
  statusOptions: ONCALL_INCIDENT_STATUS_OPTIONS,
  fields: [
    text("title", "common.title", { required: true, span: 2 }),
    {
      kind: "select",
      name: "urgency",
      labelKey: "common.priority",
      options: ONCALL_URGENCY_OPTIONS,
      filter: true,
    },
    {
      kind: "select",
      name: "status",
      labelKey: "common.status",
      options: ONCALL_INCIDENT_STATUS_OPTIONS,
      filter: true,
    },
    {
      kind: "select",
      name: "origin",
      labelKey: "oncall.origin",
      options: ONCALL_ORIGIN_OPTIONS,
      filter: true,
    },
    { kind: "date", name: "reportedAt", labelKey: "oncall.reportedAt" },
    text("reporterName", "oncall.reporterName"),
    text("reporterContact", "oncall.reporterContact"),
    {
      kind: "relation",
      name: "siteId",
      labelKey: "module.sites.singular",
      collection: "sites",
      filter: true,
    },
    {
      kind: "relation",
      name: "propertyId",
      labelKey: "module.properties.singular",
      collection: "properties",
      filter: true,
    },
    {
      kind: "relation",
      name: "buildingId",
      labelKey: "module.buildings.singular",
      collection: "buildings",
      parentValueField: "propertyId",
      parentKey: "propertyId",
    },
    {
      kind: "relation",
      name: "roomId",
      labelKey: "module.rooms.singular",
      collection: "rooms",
      parentValueField: "buildingId",
      parentKey: "buildingId",
    },
    {
      kind: "relation",
      name: "assetId",
      labelKey: "module.assets.singular",
      collection: "assets",
    },
    {
      kind: "relation",
      name: "assigneeUserId",
      labelKey: "common.assignee",
      collection: "users",
      filter: true,
    },
    text("takenAt", "oncall.takenAt"),
    text("workStartedAt", "oncall.workStartedAt"),
    text("workEndedAt", "oncall.workEndedAt"),
    {
      kind: "textarea",
      name: "description",
      labelKey: "common.description",
      span: 2,
    },
    {
      kind: "textarea",
      name: "measures",
      labelKey: "oncall.measures",
      span: 2,
    },
    {
      kind: "textarea",
      name: "materialUsed",
      labelKey: "oncall.materialUsed",
      span: 2,
    },
    {
      kind: "textarea",
      name: "closingNote",
      labelKey: "oncall.closingNote",
      span: 2,
    },
    {
      kind: "relation",
      name: "linkedDamageId",
      labelKey: "module.damages.singular",
      collection: "damages",
    },
    {
      kind: "relation",
      name: "linkedOrderId",
      labelKey: "module.orders.singular",
      collection: "orders",
    },
  ],
  searchOf: (incident) =>
    [
      incident.number,
      incident.title,
      incident.description,
      incident.reporterName,
    ]
      .filter(Boolean)
      .join(" "),
};


const budgetsConfig: ModuleConfig<"budgets"> = {
  collection: "budgets",
  titleOf: (entry) => entry.title || entry.number,
  statusField: "status",
  statusOptions: BUDGET_STATUS_OPTIONS,
  fields: [
    text("title", "common.title", { required: true, span: 2 }),
    { kind: "relation", name: "propertyId", labelKey: "module.properties.singular", collection: "properties", filter: true },
    { kind: "number", name: "year", labelKey: "budget.year", required: true },
    { kind: "select", name: "category", labelKey: "budget.category", options: BUDGET_CATEGORY_OPTIONS, filter: true },
    { kind: "select", name: "status", labelKey: "common.status", options: BUDGET_STATUS_OPTIONS, filter: true },
    { kind: "money", name: "estimatedCost", labelKey: "budget.estimatedCost" },
    { kind: "money", name: "actualCost", labelKey: "budget.actualCost" },
    { kind: "date", name: "plannedDate", labelKey: "budget.plannedDate" },
    { kind: "relation", name: "supplierId", labelKey: "module.suppliers.singular", collection: "suppliers" },
    { kind: "textarea", name: "description", labelKey: "common.description", span: 2 },
    { kind: "textarea", name: "notes", labelKey: "common.notes", span: 2 },
  ],
  searchOf: (entry) =>
    [entry.number, entry.title, entry.category, String(entry.year)]
      .filter(Boolean)
      .join(" "),
};

const pestsConfig: ModuleConfig<"pests"> = {
  collection: "pests",
  titleOf: (entry) => entry.title || entry.number,
  statusField: "status",
  statusOptions: PEST_STATUS_OPTIONS,
  fields: [
    text("title", "common.title", { required: true, span: 2 }),
    { kind: "select", name: "pestType", labelKey: "pest.type", options: PEST_TYPE_OPTIONS, filter: true },
    { kind: "select", name: "status", labelKey: "common.status", options: PEST_STATUS_OPTIONS, filter: true },
    { kind: "relation", name: "propertyId", labelKey: "module.properties.singular", collection: "properties", filter: true },
    { kind: "relation", name: "buildingId", labelKey: "module.buildings.singular", collection: "buildings" },
    { kind: "relation", name: "roomId", labelKey: "module.rooms.singular", collection: "rooms" },
    text("location", "pest.location"),
    { kind: "date", name: "reportedAt", labelKey: "pest.reportedAt" },
    { kind: "relation", name: "responsibleId", labelKey: "user.assignee", collection: "users" },
    { kind: "relation", name: "supplierId", labelKey: "pest.exterminator", collection: "suppliers" },
    { kind: "date", name: "nextCheck", labelKey: "pest.nextCheck" },
    { kind: "textarea", name: "measures", labelKey: "pest.measures", span: 2 },
    { kind: "textarea", name: "notes", labelKey: "common.notes", span: 2 },
  ],
  searchOf: (entry) =>
    [entry.number, entry.title, entry.pestType, entry.location]
      .filter(Boolean)
      .join(" "),
};

const absencesConfig: ModuleConfig<"absences"> = {
  collection: "absences",
  titleOf: (entry) => entry.type || entry.number,
  statusField: "status",
  statusOptions: ABSENCE_STATUS_OPTIONS,
  fields: [
    { kind: "relation", name: "userId", labelKey: "module.users.singular", collection: "users", required: true, filter: true },
    { kind: "select", name: "type", labelKey: "absence.type", options: ABSENCE_TYPE_OPTIONS, filter: true },
    { kind: "select", name: "status", labelKey: "common.status", options: ABSENCE_STATUS_OPTIONS, filter: true },
    { kind: "date", name: "startAt", labelKey: "absence.startAt", required: true },
    { kind: "date", name: "endAt", labelKey: "absence.endAt", required: true },
    { kind: "relation", name: "substituteUserId", labelKey: "absence.substitute", collection: "users" },
    { kind: "textarea", name: "notes", labelKey: "common.notes", span: 2 },
  ],
  searchOf: (entry) => [entry.number, entry.type].filter(Boolean).join(" "),
};

const warrantiesConfig: ModuleConfig<"warranties"> = {
  collection: "warranties",
  titleOf: (entry) => entry.title || entry.number,
  statusField: "type",
  statusOptions: WARRANTY_TYPE_OPTIONS,
  fields: [
    text("title", "common.title", { required: true, span: 2 }),
    { kind: "select", name: "type", labelKey: "warranty.type", options: WARRANTY_TYPE_OPTIONS, filter: true },
    { kind: "relation", name: "assetId", labelKey: "module.assets.singular", collection: "assets" },
    { kind: "relation", name: "propertyId", labelKey: "module.properties.singular", collection: "properties", filter: true },
    { kind: "relation", name: "buildingId", labelKey: "module.buildings.singular", collection: "buildings" },
    { kind: "relation", name: "supplierId", labelKey: "module.suppliers.singular", collection: "suppliers" },
    { kind: "date", name: "startAt", labelKey: "warranty.startAt" },
    { kind: "date", name: "endAt", labelKey: "warranty.endAt", required: true },
    { kind: "textarea", name: "notes", labelKey: "common.notes", span: 2 },
  ],
  searchOf: (entry) => [entry.number, entry.title, entry.type].filter(Boolean).join(" "),
};

const meterReadingsConfig: ModuleConfig<"meterreadings"> = {
  collection: "meterreadings",
  titleOf: (entry) => entry.meterType || entry.number,
  statusField: "meterType",
  statusOptions: METER_TYPE_OPTIONS,
  fields: [
    {
      kind: "select",
      name: "meterType",
      labelKey: "meter.type",
      options: METER_TYPE_OPTIONS,
      filter: true,
      /** Die passende Einheit wird vorgeschlagen: Wasser und Gas in m³, Strom in kWh. */
      applyChange: (value) => ({ unit: METER_UNIT_BY_TYPE[asString(value)] ?? "kwh" }),
    },
    { kind: "select", name: "unit", labelKey: "meter.unit", options: METER_UNIT_OPTIONS },
    text("meterNumber", "meter.number"),
    { kind: "relation", name: "propertyId", labelKey: "module.properties.singular", collection: "properties", filter: true },
    { kind: "relation", name: "buildingId", labelKey: "module.buildings.singular", collection: "buildings" },
    text("location", "meter.location"),
    { kind: "date", name: "readingAt", labelKey: "meter.readingAt", required: true },
    { kind: "number", name: "value", labelKey: "meter.value", required: true },
    { kind: "textarea", name: "notes", labelKey: "common.notes", span: 2 },
  ],
  searchOf: (entry) => [entry.number, entry.meterNumber, entry.location].filter(Boolean).join(" "),
};

const trainingsConfig: ModuleConfig<"trainings"> = {
  collection: "trainings",
  titleOf: (entry) => entry.title || entry.number,
  statusField: "kind",
  statusOptions: TRAINING_KIND_OPTIONS,
  fields: [
    text("title", "common.title", { required: true, span: 2 }),
    { kind: "select", name: "kind", labelKey: "training.kind", options: TRAINING_KIND_OPTIONS, filter: true },
    { kind: "date", name: "date", labelKey: "training.date", required: true },
    text("instructor", "training.instructor"),
    { kind: "participants", name: "participantRows", labelKey: "training.participants", span: 2 },
    { kind: "textarea", name: "topics", labelKey: "training.topics", span: 2 },
    { kind: "relation", name: "propertyId", labelKey: "module.properties.singular", collection: "properties", filter: true },
    { kind: "date", name: "nextDate", labelKey: "training.nextDate" },
    { kind: "textarea", name: "notes", labelKey: "common.notes", span: 2, advanced: true },
  ],
  searchOf: (entry) =>
    [entry.number, entry.title, entry.instructor, ...(entry.participantRows ?? []).map((row) => row.name), entry.topics].filter(Boolean).join(" "),
};

export const MODULE_CONFIGS: { [K in CollectionKey]: ModuleConfig<K> } = {
  customers: customersConfig,
  suppliers: suppliersConfig,
  sources: sourcesConfig,
  organizations: organizationsConfig,
  sites: sitesConfig,
  properties: propertiesConfig,
  buildings: buildingsConfig,
  rooms: roomsConfig,
  assets: assetsConfig,
  documents: documentsConfig,
  energy: energyConfig,
  solarplants: solarPlantsConfig,
  solaryields: solarYieldsConfig,
  appointments: appointmentsConfig,
  orders: ordersConfig,
  maintenances: maintenancesConfig,
  legionella: legionellaConfig,
  rcd: rcdConfig,
  inspections: inspectionsConfig,
  playgroundchecks: playgroundChecksConfig,
  firechecks: fireChecksConfig,
  keys: keysConfig,
  inventory: inventoryConfig,
  vehicles: vehiclesConfig,
  tools: toolsConfig,
  visitors: visitorsConfig,
  parking: parkingConfig,
  waste: wasteConfig,
  stock: stockConfig,
  hazards: hazardsConfig,
  outdoorAreas: outdoorAreasConfig,
  winterchecks: winterChecksConfig,
  contracts: contractsConfig,
  damages: damagesConfig,
  tickets: ticketsConfig,
  reports: reportsConfig,
  quotes: quotesConfig,
  invoices: invoicesConfig,
  cleaningareas: cleaningAreasConfig,
  cleaners: cleanersConfig,
  cleaningplans: cleaningPlansConfig,
  cleaningtasks: cleaningTasksConfig,
  cleaningchecks: cleaningChecksConfig,
  cleaningcomplaints: cleaningComplaintsConfig,
  users: usersConfig,
  activities: activitiesConfig,
  privateNotes: privateNotesConfig,
  privateFiles: privateFilesConfig,
  oncallperiods: oncallPeriodsConfig,
  oncallincidents: oncallIncidentsConfig,
  budgets: budgetsConfig,
  pests: pestsConfig,
  absences: absencesConfig,
  warranties: warrantiesConfig,
  trainings: trainingsConfig,
  meterreadings: meterReadingsConfig,
};

export const configOf = <K extends CollectionKey>(
  collection: K,
): ModuleConfig<K> => MODULE_CONFIGS[collection];

/** Leeres Formular eines Moduls; Grundlage jedes neuen Datensatzes. */
export const defaultValuesOf = (collection: CollectionKey): FormValues => {
  const defaults: FormValues = {};
  MODULE_CONFIGS[collection].fields.forEach((field) => {
    if (field.kind === "select")
      defaults[field.name] = field.options[0]?.value ?? "";
    else if (field.kind === "address")
      defaults[field.name] = {
        street: "",
        zip: "",
        city: "",
        country: "Schweiz",
      };
    else if (field.kind === "switch") defaults[field.name] = false;
    else if (field.kind === "suggest")
      defaults[field.name] = field.suggestionsOf(defaults)[0] ?? "";
    else defaults[field.name] = "";
  });
  if (
    collection === "playgroundchecks" ||
    collection === "inspections" ||
    collection === "firechecks"
  ) {
    defaults.checklist = suvaChecklist(collection, asString(defaults.type));
  }
  return defaults;
};

/** Titel eines beliebigen Datensatzes; genutzt von Auswahlfeldern und Verweisen. */
export const titleOfEntity = (
  collection: CollectionKey,
  entity: BaseEntity,
): string => {
  const titleOf = MODULE_CONFIGS[collection].titleOf as (
    value: BaseEntity,
  ) => string;
  return titleOf(entity);
};
