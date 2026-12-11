"use client";

/**
 * Uebersicht eines Moduls.
 *
 * Enthaelt Suche, Filter, Sortierung und das Anlegen neuer Datensaetze - fuer
 * jedes Modul identisch aufgebaut.
 */
import { type ReactNode, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CopyPlus, Plus } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import { EmptyState } from "@/components/common/empty-state";
import { FavoriteButton } from "@/components/common/favorite-button";
import { StatusBadge } from "@/components/common/status-badge";
import {
  BULK_COLLECTIONS,
  BulkCreateDialog,
} from "@/components/module/bulk-create-dialog";
import { DataExchange } from "@/components/module/data-exchange";
import { EntityForm } from "@/components/module/entity-form";
import { duplicateSuppliers } from "@/lib/suppliers/duplicates";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAccess } from "@/lib/auth/scope";
import {
  useCollection,
  useCollectionItems,
  useCompleteStore,
  useEntityIndex,
} from "@/lib/data/store";
import { fieldValue, stringField } from "@/lib/entity-values";
import { checklistTemplateFor } from "@/lib/cleaning/checklists";
import { useT } from "@/lib/i18n/provider";
import { configOf, defaultValuesOf, titleOfEntity } from "@/lib/module-config";
import { moduleByCollection, moduleByKey } from "@/lib/modules";
import { closedStatusValues } from "@/lib/module-status";
import {
  type CompletableKey,
  isCompletable,
  useMarkDone,
} from "@/lib/workflow/complete";
import { FormValues, SelectField, asString } from "@/lib/schema";
import { useSettings } from "@/lib/settings/provider";
import { BaseEntity, CollectionKey, InvoicePaymentData, ModuleKey, Supplier } from "@/lib/types";
import { referenceFor } from "@/lib/invoices/swiss-qr";
import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/utils/format";

type SortKey = "newest" | "oldest" | "name";

/** Auswahl "offen": alles ausser den abgeschlossenen Zustaenden. */
const OPEN_FILTER = "__open";

/** Auswahl "abgeschlossen": alle erledigten Zustaende eines Moduls. */
export const CLOSED_FILTER = "__closed";

/** Feste Einschraenkung der Liste, z. B. auf die eigenen Reinigungsaufgaben. */
export interface ListRestriction {
  field: string;
  value: string;
}

export function ModuleList({
  collection,
  only,
  extraFilter,
  initialStatus,
  exchangeOpen = false,
  moduleKey,
  defaults,
  hiddenFields,
}: {
  collection: CollectionKey;
  only?: ListRestriction;
  /** Zusaetzliche Eingrenzung, z. B. ueberfaellige Tickets. */
  extraFilter?: (item: BaseEntity) => boolean;
  /** Vorbelegter Statusfilter; ohne Angabe die offenen Datensaetze. */
  initialStatus?: string;
  /** Der Austausch soll bei besonders import-/exportlastigen Modulen offen starten. */
  exchangeOpen?: boolean;
  /** Bei geteilten Sammlungen: uebernimmt Titel und Rechtecke dieses Moduls. */
  moduleKey?: ModuleKey;
  /** Vorbelegte Feldwerte fuer neue Datensaetze in dieser Ansicht. */
  defaults?: FormValues;
  /** Feldnamen, die im Formular und in den Filtern nicht erscheinen (z. B. fest gesetzte Art). */
  hiddenFields?: string[];
}) {
  const t = useT();
  const router = useRouter();
  const moduleDef = moduleKey
    ? moduleByKey(moduleKey)
    : moduleByCollection(collection);
  const config = configOf(collection);
  const { items: all, create, update, remove } = useCollection(collection);
  const store = useCompleteStore();
  const markDone = useMarkDone(collection as CompletableKey);
  const access = useAccess();
  /** Nur Datensaetze des eigenen Sichtbereichs; die Rolle entscheidet. */
  const items = useMemo(
    () => all.filter((item) => access.visible(collection, item)),
    [access, all, collection],
  );
  const mayWrite = access.canWrite(moduleDef.key);
  const mayDelete = access.canDelete(moduleDef.key);
  const { settings } = useSettings();

  /** Erledigte Datensaetze bleiben erhalten, sind aber zuerst ausgeblendet. */
  const closed = useMemo(() => closedStatusValues(collection), [collection]);

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>(
    initialStatus ?? (closed.length ? OPEN_FILTER : "all"),
  );
  const [relationFilters, setRelationFilters] = useState<
    Record<string, string>
  >({});
  const [sort, setSort] = useState<SortKey>("newest");
  const searchParams = useSearchParams();
  /** Schnellaktionen (Dashboard, Objektuebersicht) oeffnen das Formular direkt:
      ?new=1 - reaktiv, damit es auch bei der Navigation von einer anderen
      Seite zuverlaessig aufgeht. */
  const [formOpen, setFormOpen] = useState(
    searchParams.get("new") === "1",
  );
  // Aenderung der URL-Parameter waehrend die Liste offen ist (z. B. andere
  // Anlage): Formular wieder aufmachen. Render-Zeit-Abgleich statt Effekt,
  // damit kein kaskadierender Render entsteht.
  const newMarker = searchParams.get("new") === "1" ? searchParams.toString() : "";
  const [seenNewMarker, setSeenNewMarker] = useState(newMarker);
  if (newMarker && newMarker !== seenNewMarker) {
    setSeenNewMarker(newMarker);
    setFormOpen(true);
  }
  /** Serienerfassung: eine Kontrolle fuer viele Raeume oder Anlagen zugleich. */
  const [bulkOpen, setBulkOpen] = useState(false);
  const [massOpen, setMassOpen] = useState(false);
  const [massDeleteOpen, setMassDeleteOpen] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [massField, setMassField] = useState("");
  const [massValue, setMassValue] = useState("");
  const mayBulk = mayWrite && BULK_COLLECTIONS.includes(collection);
  const massFields = useMemo(
    () =>
      config.fields.filter(
        (field) =>
          field.kind === "select" ||
          field.kind === "text" ||
          field.kind === "number",
      ),
    [config],
  );

  const statusField = useMemo(
    () =>
      config.fields.find(
        (field): field is SelectField =>
          field.kind === "select" && field.name === config.statusField,
      ),
    [config],
  );
  const visibleFields = useMemo(
    () =>
      hiddenFields?.length
        ? config.fields.filter((field) => !hiddenFields.includes(field.name))
        : config.fields,
    [config, hiddenFields],
  );
  const relationFilterFields = useMemo(
    () =>
      visibleFields.filter(
        (field) => field.kind === "relation" && field.filter,
      ),
    [visibleFields],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const searchOf = config.searchOf as (
      entity: (typeof items)[number],
    ) => string;
    const active = Object.entries(relationFilters).filter(
      ([, value]) => value && value !== "all",
    );
    const result = items.filter((item) => {
      if (only && stringField(item, only.field) !== only.value) return false;
      if (extraFilter && !extraFilter(item)) return false;
      if (needle && !searchOf(item).toLowerCase().includes(needle))
        return false;
      if (statusFilter !== "all" && config.statusField) {
        const status = stringField(item, config.statusField);
        if (statusFilter === OPEN_FILTER) {
          if (closed.includes(status)) return false;
        } else if (statusFilter === CLOSED_FILTER) {
          if (!closed.includes(status)) return false;
        } else if (status !== statusFilter) return false;
      }
      return active.every(([name, value]) => stringField(item, name) === value);
    });
    const titleOf = config.titleOf as (
      entity: (typeof items)[number],
    ) => string;
    return result.sort((a, b) => {
      if (sort === "name") return titleOf(a).localeCompare(titleOf(b));
      if (sort === "oldest") return a.createdAt.localeCompare(b.createdAt);
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [
    closed,
    config,
    extraFilter,
    items,
    only,
    query,
    relationFilters,
    sort,
    statusFilter,
  ]);

  /** Anzahl je Status in einem Durchgang statt einer Suche je Auswahl. */
  const statusCounts = useMemo(() => {
    const counts = new Map<string, number>();
    if (!statusField) return counts;
    items
      .filter((item) => !only || stringField(item, only.field) === only.value)
      .forEach((item) => {
        const value = stringField(item, statusField.name);
        counts.set(value, (counts.get(value) ?? 0) + 1);
        if (closed.includes(value))
          counts.set(CLOSED_FILTER, (counts.get(CLOSED_FILTER) ?? 0) + 1);
        else counts.set(OPEN_FILTER, (counts.get(OPEN_FILTER) ?? 0) + 1);
      });
    return counts;
  }, [closed, items, only, statusField]);

  const allSelected =
    filtered.length > 0 && filtered.every((item) => selected.includes(item.id));
  const applyMassEdit = () => {
    const field = massFields.find((entry) => entry.name === massField);
    if (!field || selected.length === 0) return;
    const value = field.kind === "number" ? (massValue ? Number(massValue) : undefined) : massValue;
    selected.forEach((id) =>
      update(id, { [massField]: value } as never, "history.bulkUpdated"),
    );
    setSelected([]);
    setMassField("");
    setMassValue("");
    setMassOpen(false);
  };

  const initialValues = useMemo(() => {
    /** Direktaktionen (z. B. Objektuebersicht) geben Bezuege in der Adresse mit:
        jedes Formularfeld, dessen Name als Parameter vorkommt, wird vorbelegt. */
    const fromUrl: Record<string, string> = {};
    for (const field of config.fields) {
      const value = searchParams.get(field.name);
      if (value) fromUrl[field.name] = value;
    }
    const merged: FormValues = {
      ...defaultValuesOf(collection),
      ...fromUrl,
      ...defaults,
    };
    /** Vorbelegte Werte loesen ihre Folgewirkungen aus (Checklisten,
        Bezugsfelder), als haette der Benutzer sie der Reihe nach gewaehlt. */
    for (const field of config.fields) {
      if (!field.applyChange || !(field.name in fromUrl)) continue;
      const value = merged[field.name];
      const entity =
        field.kind === "relation"
          ? store[field.collection]?.find((item) => item.id === value)
          : undefined;
      Object.assign(merged, field.applyChange(value, merged, entity));
    }
    return merged;
  }, [collection, config, defaults, searchParams, store]);

  const handleCreate = (values: FormValues) => {
    if (collection === "suppliers") {
      const existing = duplicateSuppliers(
        all as Supplier[],
        values as Partial<Supplier>,
      )[0];
      if (existing) {
        toast.error(`${t("supplier.duplicateBlocked")}: ${existing.name}`);
        router.push(`${moduleDef.path}/${existing.id}`);
        return;
      }
    }
    const payment: InvoicePaymentData = {
      recipient: settings.paymentRecipient,
      address: settings.paymentAddress,
      iban: settings.paymentIban,
      qrIban: settings.paymentQrIban,
      bank: settings.paymentBank,
      bic: settings.paymentBic,
      referenceType: settings.paymentReferenceType,
    };
    const preparedValues =
      collection === "cleaningareas" &&
      (!Array.isArray(values.checklist) || values.checklist.length === 0)
        ? { ...values, checklist: checklistTemplateFor(String(values.type || "office")) }
        : values;
    const entity = create(
      collection === "invoices"
        ? { ...preparedValues, payment, qrReference: "" }
        : preparedValues as never,
      settings.profileName || settings.companyName,
    );
    if (collection === "invoices") {
      update(entity.id, {
        payment,
        qrReference: referenceFor(entity.number, payment),
      } as never);
    }
    toast.success(t("toast.created"));
    router.push(`${moduleDef.path}/${entity.id}`);
  };

  return (
    <div className="flex flex-col gap-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            <moduleDef.icon className="size-6 shrink-0 text-primary sm:size-7" aria-hidden />
            {t(moduleDef.labelKey)}
          </h1>
          <p className="text-sm text-muted-foreground">
            {filtered.length} {t("list.count")}
          </p>
        </div>
        {mayWrite ? (
          <div className="flex flex-wrap items-center gap-2">
            <details className="relative">
              <summary className="flex h-11 cursor-pointer list-none items-center rounded-md border bg-background px-4 text-sm font-medium shadow-xs hover:bg-accent [&::-webkit-details-marker]:hidden">
                {t("nav.more")}
              </summary>
              <div className="absolute right-0 z-10 mt-2 flex min-w-48 flex-col gap-2 rounded-lg border bg-popover p-2 shadow-lg">
                <Button
                  variant="outline"
                  onClick={() =>
                    setSelected(allSelected ? [] : filtered.map((item) => item.id))
                  }
                >
                  {t("list.selectAll")}
                </Button>
                {selected.length > 0 ? (
                  <Button variant="outline" onClick={() => setMassOpen(true)}>
                    {t("list.bulkEdit")} ({selected.length})
                  </Button>
                ) : null}
                {selected.length > 0 && mayDelete ? (
                  <Button
                    variant="destructive"
                    onClick={() => setMassDeleteOpen(true)}
                    data-testid="bulk-delete"
                  >
                    {t("action.delete")} ({selected.length})
                  </Button>
                ) : null}
                {selected.length > 0 && isCompletable(collection) ? (
                  <Button
                    variant="outline"
                    onClick={() => {
                      selected.forEach((id) => markDone(id));
                      setSelected([]);
                    }}
                    data-testid="bulk-done"
                  >
                    {t("action.markDone")} ({selected.length})
                  </Button>
                ) : null}
                {mayBulk ? (
                  <Button
                    variant="outline"
                    onClick={() => setBulkOpen(true)}
                    data-testid="bulk-new"
                  >
                    <CopyPlus className="size-4" aria-hidden />
                    {t("bulk.action")}
                  </Button>
                ) : null}
              </div>
            </details>
            <Button size="lg" onClick={() => setFormOpen(true)} data-testid="new-entity">
              <Plus className="size-4" aria-hidden />
              {t("action.new")}
            </Button>
          </div>
        ) : (
          <span className="rounded-full border px-3 py-1 text-xs text-muted-foreground">
            {t("access.readOnly")}
          </span>
        )}
      </header>

      <div className="flex flex-col gap-3">
        <details open={exchangeOpen}>
          <summary className="cursor-pointer list-none rounded-lg border px-4 py-3 text-center text-sm font-medium text-muted-foreground">
            {t("nav.more")}
          </summary>
          <div className="mt-2">
            <DataExchange
              collection={collection}
              items={filtered}
              mayWrite={mayWrite}
            />
          </div>
        </details>

        <Input
          data-testid="module-search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t("list.searchPlaceholder")}
          className="h-11"
        />

        {statusField ? (
          <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
            {closed.length ? (
              <FilterChip
                active={statusFilter === OPEN_FILTER}
                label={t("list.filter.open")}
                count={statusCounts.get(OPEN_FILTER) ?? 0}
                onClick={() => setStatusFilter(OPEN_FILTER)}
              />
            ) : null}
            <FilterChip
              active={statusFilter === "all"}
              label={t("common.all")}
              count={items.length}
              onClick={() => setStatusFilter("all")}
            />
            {statusField.options.map((option) => (
              <FilterChip
                key={option.value}
                active={statusFilter === option.value}
                label={t(option.labelKey)}
                count={statusCounts.get(option.value) ?? 0}
                onClick={() => setStatusFilter(option.value)}
              />
            ))}
          </div>
        ) : null}

        <div className="flex flex-wrap gap-2">
          {relationFilterFields.map((field) => (
            <div key={field.name} className="min-w-40 flex-1 sm:max-w-56">
              <RelationFilter
                labelKey={
                  field.kind === "relation" ? field.labelKey : field.labelKey
                }
                collection={
                  field.kind === "relation" ? field.collection : collection
                }
                value={relationFilters[field.name] ?? "all"}
                onChange={(value) =>
                  setRelationFilters((current) => ({
                    ...current,
                    [field.name]: value,
                  }))
                }
              />
            </div>
          ))}
          {query ||
          statusFilter !== (closed.length ? OPEN_FILTER : "all") ||
          Object.values(relationFilters).some(
            (value) => value && value !== "all",
          ) ? (
            <Button
              variant="ghost"
              className="h-11"
              data-testid="reset-filters"
              onClick={() => {
                setQuery("");
                setStatusFilter(closed.length ? OPEN_FILTER : "all");
                setRelationFilters({});
              }}
            >
              {t("list.resetFilters")}
            </Button>
          ) : null}
          <div className="min-w-40 flex-1 sm:max-w-44">
            <Select
              value={sort}
              onValueChange={(value) => setSort(value as SortKey)}
            >
              <SelectTrigger className="w-full" data-testid="sort-select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">{t("list.sort.newest")}</SelectItem>
                <SelectItem value="oldest">{t("list.sort.oldest")}</SelectItem>
                <SelectItem value="name">{t("list.sort.name")}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={moduleDef.icon}
          titleKey={items.length === 0 ? "list.empty" : "list.noSearchResults"}
          textKey={items.length === 0 ? "list.emptyHint" : undefined}
          action={
            items.length === 0 && mayWrite ? (
              <Button onClick={() => setFormOpen(true)} variant="outline">
                <Plus className="size-4" aria-hidden />
                {t("action.new")}
              </Button>
            ) : undefined
          }
        />
      ) : (
        <EntityGrid
          key={`${collection}|${query}|${statusFilter}|${sort}|${JSON.stringify(relationFilters)}`}
          items={filtered}
          render={(item) => (
            <li key={item.id} className="relative">
              {mayWrite ? (
                <Checkbox
                  className="absolute left-3 top-3 z-10 bg-card"
                  onClick={(event) => event.stopPropagation()}
                  checked={selected.includes(item.id)}
                  onCheckedChange={(checked) =>
                    setSelected((current) =>
                      checked
                        ? [...new Set([...current, item.id])]
                        : current.filter((id) => id !== item.id),
                    )
                  }
                  aria-label={t("list.select")}
                />
              ) : null}
              <Link
                href={`${moduleDef.path}/${item.id}`}
                prefetch={false}
                data-testid="entity-card"
                className="flex h-full flex-col gap-2 rounded-xl border bg-card p-4 pl-10 transition-colors hover:border-primary/40 hover:bg-accent/40"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-start gap-3">
                    {Array.isArray((item as { photos?: { url: string }[] }).photos) &&
                    (item as { photos?: { url: string }[] }).photos!.length > 0 ? (
                      // eslint-disable-next-line @next/next/no-img-element -- Data-URL aus der eigenen Galerie
                      <img
                        src={(item as { photos: { url: string }[] }).photos[0].url}
                        alt=""
                        className="size-12 shrink-0 rounded-lg border object-cover"
                        data-testid="card-photo"
                      />
                    ) : null}
                    <div className="min-w-0">
                      <p className="font-mono text-xs text-muted-foreground">
                        {item.number}
                      </p>
                      <p className="truncate font-medium">
                        {titleOfEntity(collection, item)}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    {config.statusField && config.statusOptions ? (
                      <StatusBadge
                        value={stringField(item, config.statusField)}
                        options={config.statusOptions}
                      />
                    ) : null}
                    <FavoriteButton
                      collection={collection}
                      id={item.id}
                      variant="ghost"
                    />
                  </div>
                </div>
                <CardMeta collection={collection} entity={item} />
                <p className="mt-auto pt-2 text-xs text-muted-foreground">
                  {t("common.updatedAt")}:{" "}
                  {formatDate(item.updatedAt, settings.language)}
                </p>
              </Link>
            </li>
          )}
        />
      )}

      {mayBulk ? (
        <BulkCreateDialog
          collection={collection}
          open={bulkOpen}
          onOpenChange={setBulkOpen}
        />
      ) : null}

      <AlertDialog open={massDeleteOpen} onOpenChange={setMassDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("list.bulkDeleteTitle")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("list.bulkDeleteText").replace("{count}", String(selected.length))}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("action.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              data-testid="confirm-bulk-delete"
              onClick={() => {
                selected.forEach((id) => remove(id));
                toast.success(t("toast.deleted"));
                setSelected([]);
              }}
            >
              {t("action.delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={massOpen} onOpenChange={setMassOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("list.bulkEdit")}</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-3">
            <Select
              value={massField}
              onValueChange={(value) => {
                setMassField(value);
                setMassValue("");
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder={t("list.field")} />
              </SelectTrigger>
              <SelectContent>
                {massFields.map((field) => (
                  <SelectItem key={field.name} value={field.name}>
                    {t(field.labelKey)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {massFields.find((field) => field.name === massField)?.kind === "select" ? (
              <Select value={massValue} onValueChange={setMassValue}>
                <SelectTrigger>
                  <SelectValue placeholder={t("list.value")} />
                </SelectTrigger>
                <SelectContent>
                  {(
                    massFields.find((field) => field.name === massField) as
                      | SelectField
                      | undefined
                  )?.options.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {t(option.labelKey)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <Input
                type={
                  massFields.find((field) => field.name === massField)?.kind ===
                  "number"
                    ? "number"
                    : "text"
                }
                value={massValue}
                onChange={(event) => setMassValue(event.target.value)}
                placeholder={t("list.value")}
              />
            )}
          </div>
          <DialogFooter>
            <Button onClick={applyMassEdit} disabled={!massField}>
              {t("action.save")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <EntityForm
        /** Laedt der Speicher nach, aendern sich die vorbelegten Werte;
            der Schluessel mounted das Formular dann mit dem vollen Stand neu. */
        key={JSON.stringify(initialValues)}
        open={formOpen}
        onOpenChange={setFormOpen}
        title={`${t("action.new")} · ${t(moduleDef.singularKey)}`}
        fields={visibleFields}
        initialValues={initialValues}
        onSubmit={handleCreate}
      />
    </div>
  );
}

/**
 * Kartenliste in Schritten.
 *
 * Es werden nur die ersten Karten gezeichnet; weitere kommen auf Wunsch dazu.
 * Bei sehr vielen Datensaetzen bleibt die Seite dadurch auch auf dem Telefon
 * schnell. Der Zaehler beginnt bei jeder neuen Filterung von vorn, weil die
 * aufrufende Stelle diese Komponente ueber ihren Schluessel neu aufbaut.
 */
const PAGE_SIZE = 30;

function EntityGrid<T extends BaseEntity>({
  items,
  render,
}: {
  items: T[];
  render: (item: T) => ReactNode;
}) {
  const t = useT();
  const [count, setCount] = useState(PAGE_SIZE);
  const visible = items.length <= count ? items : items.slice(0, count);

  return (
    <div className="flex flex-col gap-3">
      <ul
        data-testid="entity-list"
        className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3"
      >
        {visible.map((item) => render(item))}
      </ul>
      {items.length > visible.length ? (
        <Button
          variant="outline"
          className="self-center"
          data-testid="load-more"
          onClick={() => setCount((current) => current + PAGE_SIZE)}
        >
          {t("list.loadMore")} ({items.length - visible.length})
        </Button>
      ) : null}
    </div>
  );
}

function FilterChip({
  active,
  label,
  count,
  onClick,
}: {
  active: boolean;
  label: string;
  count: number;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-testid="filter-chip"
      data-active={active}
      className={cn(
        "shrink-0 rounded-full border px-3 py-2 text-sm font-medium transition-colors",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "bg-card hover:bg-accent/50",
      )}
    >
      {label}
      <span
        className={cn(
          "ml-2 text-xs",
          active ? "opacity-80" : "text-muted-foreground",
        )}
      >
        {count}
      </span>
    </button>
  );
}

function RelationFilter({
  labelKey,
  collection,
  value,
  onChange,
}: {
  labelKey: Parameters<ReturnType<typeof useT>>[0];
  collection: CollectionKey;
  value: string;
  onChange: (value: string) => void;
}) {
  const t = useT();
  const items = useCollectionItems(collection);
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-full" data-testid={`filter-${collection}`}>
        <SelectValue placeholder={t(labelKey)} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">{t(labelKey)}</SelectItem>
        {items.map((item) => (
          <SelectItem key={item.id} value={item.id}>
            {titleOfEntity(collection, item)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/** Zwei Kennzahlen je Karte: die wichtigsten Verknuepfungen oder Felder. */
function CardMeta({
  collection,
  entity,
}: {
  collection: CollectionKey;
  entity: { id: string };
}) {
  const config = configOf(collection);
  const t = useT();
  const { settings } = useSettings();
  const relevant = config.fields
    .filter((field) =>
      ["relation", "date", "address", "text"].includes(field.kind),
    )
    .slice(0, 2);

  return (
    <dl className="grid gap-1 text-sm">
      {relevant.map((field) => (
        <MetaRow
          key={field.name}
          label={t(field.labelKey)}
          field={field}
          entity={entity as never}
          language={settings.language}
        />
      ))}
    </dl>
  );
}

function MetaRow({
  label,
  field,
  entity,
  language,
}: {
  label: string;
  field: ReturnType<typeof configOf>["fields"][number];
  entity: Parameters<typeof fieldValue>[0];
  language: Parameters<typeof formatDate>[1];
}) {
  const index = useEntityIndex(
    field.kind === "relation" ? field.collection : "customers",
  );
  const raw = fieldValue(entity, field.name);

  let display = "";
  if (field.kind === "relation") {
    const target = index.get(asString(raw));
    display = target ? titleOfEntity(field.collection, target) : "";
  } else if (field.kind === "date") {
    display = asString(raw) ? formatDate(asString(raw), language) : "";
  } else if (field.kind === "address" && raw && typeof raw === "object") {
    const address = raw as { street?: string; zip?: string; city?: string };
    display = [
      address.street,
      [address.zip, address.city].filter(Boolean).join(" "),
    ]
      .filter(Boolean)
      .join(", ");
  } else {
    display = asString(raw);
  }

  if (!display) return null;
  return (
    <div className="flex gap-2 text-muted-foreground">
      <dt className="shrink-0">{label}:</dt>
      <dd className="truncate text-foreground">{display}</dd>
    </div>
  );
}
