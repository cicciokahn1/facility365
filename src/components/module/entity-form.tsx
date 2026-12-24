"use client";

/**
 * Formular eines Moduls.
 *
 * Der Aufbau folgt der Feldbeschreibung des Moduls; alle Module sehen dadurch
 * gleich aus. Auf dem Telefon oeffnet sich das Formular als Vollbild.
 */
import { useMemo, useRef, useState } from "react";

import { Download, Plus, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";

import { RelationSelect } from "@/components/module/relation-select";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useAccess } from "@/lib/auth/scope";
import { useCollection, useCompleteStore } from "@/lib/data/store";
import { useT } from "@/lib/i18n/provider";
import { configOf, defaultValuesOf } from "@/lib/module-config";
import { moduleByCollection } from "@/lib/modules";
import {
  FieldDef,
  FormValues,
  RelationField as RelationFieldDef,
  asNumber,
  asString,
  isAddressValue,
} from "@/lib/schema";
import { useSettings } from "@/lib/settings/provider";
import type { ChecklistItem, DocumentFile } from "@/lib/types";
import {
  LINKED_DOCUMENT_ACCEPT,
  documentFromFile,
  downloadDataUrl,
} from "@/lib/media";
import { ChecklistEditor } from "@/components/module/checklist-editor";
import { cn } from "@/lib/utils";

export interface EntityFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  fields: FieldDef[];
  initialValues: FormValues;
  onSubmit: (values: FormValues) => void;
}

const addressOf = (value: unknown) =>
  isAddressValue(value)
    ? value
    : { street: "", zip: "", city: "", country: "Schweiz" };

/**
 * Der Inhalt wird nur bei geoeffnetem Dialog eingehaengt; die Eingaben starten
 * dadurch bei jedem Oeffnen frisch, ohne Zuruecksetzen ueber einen Effekt.
 */
export function EntityForm({ open, onOpenChange, ...rest }: EntityFormProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open ? <FormBody onOpenChange={onOpenChange} {...rest} /> : null}
    </Dialog>
  );
}

function FormBody({
  onOpenChange,
  title,
  fields,
  initialValues,
  onSubmit,
}: Omit<EntityFormProps, "open">) {
  const t = useT();
  const [values, setValues] = useState<FormValues>(initialValues);
  const [touched, setTouched] = useState(false);
  const [showAllFields, setShowAllFields] = useState(false);

  const availableFields = fields.filter(
    (field) => !field.visibleWhen || field.visibleWhen(values),
  );
  const simpleFields = availableFields.filter((field) => !field.advanced);
  const visibleFields =
    showAllFields
      ? availableFields
      : simpleFields.length <= 5 || fields.some((field) => field.advanced)
        ? simpleFields
        : simpleFields.filter((field, index) => field.required || index < 5);

  const missing = visibleFields
    .filter(
      (field) => field.required && asString(values[field.name]).trim() === "",
    )
    .map((field) => field.name);

  const store = useCompleteStore();

  const setValue = (field: FieldDef, value: unknown) =>
    setValues((current) => {
      const next = { ...current, [field.name]: value };
      if (!field.applyChange) return next;
      const entity =
        field.kind === "relation"
          ? store[field.collection]?.find((item) => item.id === value)
          : undefined;
      return { ...next, ...field.applyChange(value, current, entity) };
    });

  const submit = () => {
    setTouched(true);
    if (missing.length > 0) return;
    onSubmit(values);
    onOpenChange(false);
  };

  return (
    <DialogContent
      data-testid="entity-form"
      className="max-h-[92dvh] w-[calc(100vw-1.5rem)] max-w-2xl overflow-y-auto sm:w-full"
    >
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription className="sr-only">{title}</DialogDescription>
      </DialogHeader>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {visibleFields.map((field) => {
          const labelKey = field.labelKeyOf
            ? field.labelKeyOf(values)
            : field.labelKey;
          const invalid = touched && missing.includes(field.name);
          const fieldId = `field-${field.name}`;
          return (
            <div
              key={field.name}
              className={cn(
                "flex flex-col gap-1.5",
                field.span === 2 && "sm:col-span-2",
              )}
            >
              <Label htmlFor={fieldId}>
                {t(labelKey)}
                {field.required ? (
                  <span className="text-destructive"> *</span>
                ) : null}
              </Label>
              <FieldControl
                field={field}
                id={fieldId}
                values={values}
                onChange={(value) => setValue(field, value)}
              />
              {invalid ? (
                <p className="text-xs text-destructive">
                  {t("common.required")}
                </p>
              ) : field.hintKey ? (
                <p className="text-xs text-muted-foreground">
                  {t(field.hintKey)}
                </p>
              ) : null}
            </div>
          );
        })}
      </div>

      {/* Kontrollen mit SUVA-Vorlage: die Checkliste direkt beim Ausfuellen. */}
      {Array.isArray(values.checklist) &&
      (values.checklist as ChecklistItem[]).length > 0 ? (
        <ChecklistEditor
          items={values.checklist as ChecklistItem[]}
          onChange={(items) => setValues((current) => ({ ...current, checklist: items }))}
        />
      ) : null}

      {!showAllFields && availableFields.length > visibleFields.length ? (
        <Button
          type="button"
          variant="outline"
          className="w-full sm:w-auto"
          onClick={() => setShowAllFields(true)}
        >
          {t("action.showMore")}
        </Button>
      ) : showAllFields && availableFields.length > 5 ? (
        <Button
          type="button"
          variant="ghost"
          className="w-full sm:w-auto"
          onClick={() => setShowAllFields(false)}
        >
          {t("action.showLess")}
        </Button>
      ) : null}

      <DialogFooter className="gap-2 sm:gap-2">
        <Button
          variant="outline"
          onClick={() => onOpenChange(false)}
          data-testid="form-cancel"
        >
          {t("action.cancel")}
        </Button>
        <Button onClick={submit} data-testid="form-save">
          {t("action.save")}
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}

/**
 * Auswahl eines verknuepften Datensatzes mit "+ Neu erstellen".
 *
 * Fehlt der uebergeordnete Eintrag - etwa das Gebaeude eines Raums - wird er
 * direkt hier angelegt und anschliessend im laufenden Formular uebernommen.
 * Ein Wechsel in das andere Modul ist dadurch nicht mehr noetig.
 */
function RelationControl({
  field,
  id,
  values,
  onChange,
}: {
  field: RelationFieldDef;
  id: string;
  values: FormValues;
  onChange: (value: unknown) => void;
}) {
  const t = useT();
  const access = useAccess();
  const { settings } = useSettings();
  const { create } = useCollection(field.collection);
  const [open, setOpen] = useState(false);

  const parentValue = field.parentValueField
    ? asString(values[field.parentValueField])
    : undefined;
  const mayCreate = access.canWrite(field.collection);

  /** Die bereits gewaehlte Zuordnung wird in den neuen Datensatz uebernommen. */
  const initialValues = useMemo(() => {
    const defaults = defaultValuesOf(field.collection);
    if (field.parentKey && parentValue) defaults[field.parentKey] = parentValue;
    return defaults;
  }, [field.collection, field.parentKey, parentValue]);

  return (
    <>
      <RelationSelect
        id={id}
        collection={field.collection}
        value={asString(values[field.name])}
        onChange={onChange}
        parentKey={field.parentKey}
        parentValue={parentValue}
        onCreate={mayCreate ? () => setOpen(true) : undefined}
      />
      {mayCreate ? (
        <EntityForm
          open={open}
          onOpenChange={setOpen}
          title={`${t("action.new")} · ${t(moduleByCollection(field.collection).singularKey)}`}
          fields={configOf(field.collection).fields}
          initialValues={initialValues}
          onSubmit={(next) => {
            const entity = create(
              next as never,
              settings.profileName || settings.companyName,
            );
            toast.success(t("toast.created"));
            onChange(entity.id);
          }}
        />
      ) : null}
    </>
  );
}

function FieldControl({
  field,
  id,
  values,
  onChange,
}: {
  field: FieldDef;
  id: string;
  values: FormValues;
  onChange: (value: unknown) => void;
}) {
  const t = useT();
  const raw = values[field.name];

  switch (field.kind) {
    case "textarea":
      return (
        <Textarea
          id={id}
          rows={3}
          value={asString(raw)}
          onChange={(event) => onChange(event.target.value)}
        />
      );
    case "participants": {
      const rows = Array.isArray(raw)
        ? (raw as { name?: string; detail?: string }[]).map((row) => ({
            name: row?.name ?? "",
            detail: row?.detail ?? "",
          }))
        : [];
      const setRows = (next: { name: string; detail: string }[]) => onChange(next);
      return (
        <div className="flex flex-col gap-2" data-testid="participants-editor">
          {rows.length > 0 ? (
            <div className="divide-y rounded-lg border">
              <div className="grid grid-cols-[1fr_1fr_2.25rem] gap-2 px-2 py-1 text-xs font-medium text-muted-foreground">
                <span>{t("training.participantName")}</span>
                <span>{t("training.participantDetail")}</span>
                <span />
              </div>
              {rows.map((row, index) => (
                <div key={index} className="grid grid-cols-[1fr_1fr_2.25rem] items-center gap-2 px-2 py-1">
                  <Input
                    value={row.name}
                    onChange={(event) =>
                      setRows(rows.map((entry, i) => (i === index ? { ...entry, name: event.target.value } : entry)))
                    }
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        setRows([...rows, { name: "", detail: "" }]);
                      }
                    }}
                    className="h-9"
                    data-testid={`participant-name-${index}`}
                  />
                  <Input
                    value={row.detail}
                    onChange={(event) =>
                      setRows(rows.map((entry, i) => (i === index ? { ...entry, detail: event.target.value } : entry)))
                    }
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        setRows([...rows, { name: "", detail: "" }]);
                      }
                    }}
                    className="h-9"
                    data-testid={`participant-detail-${index}`}
                  />
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    aria-label={t("action.delete")}
                    onClick={() => setRows(rows.filter((_, i) => i !== index))}
                  >
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>
          ) : null}
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="self-start"
            onClick={() => setRows([...rows, { name: "", detail: "" }])}
            data-testid="participant-add"
          >
            <Plus className="size-4" aria-hidden />
            {t("training.addParticipant")}
          </Button>
        </div>
      );
    }
    case "select":
      return (
        <Select value={asString(raw)} onValueChange={onChange}>
          <SelectTrigger id={id} className="w-full">
            <SelectValue placeholder={t("common.select")} />
          </SelectTrigger>
          <SelectContent>
            {field.options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {t(option.labelKey)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      );
    case "relation":
      return (
        <RelationControl
          field={field}
          id={id}
          values={values}
          onChange={onChange}
        />
      );
    case "switch":
      return (
        <div className="flex h-10 items-center">
          <Switch id={id} checked={raw === true} onCheckedChange={onChange} />
        </div>
      );
    case "address": {
      const address = addressOf(raw);
      return (
        <div className="grid grid-cols-6 gap-2">
          <Input
            id={id}
            className="col-span-6"
            placeholder={t("common.street")}
            value={address.street}
            onChange={(event) =>
              onChange({ ...address, street: event.target.value })
            }
          />
          <Input
            className="col-span-2"
            placeholder={t("common.zip")}
            inputMode="numeric"
            value={address.zip}
            onChange={(event) =>
              onChange({ ...address, zip: event.target.value })
            }
          />
          <Input
            className="col-span-4"
            placeholder={t("common.city")}
            value={address.city}
            onChange={(event) =>
              onChange({ ...address, city: event.target.value })
            }
          />
        </div>
      );
    }
    case "number":
    case "money":
      return (
        <Input
          id={id}
          type="number"
          inputMode="decimal"
          step={field.kind === "money" ? "0.05" : "any"}
          value={raw === undefined || raw === null ? "" : String(raw)}
          onChange={(event) => onChange(asNumber(event.target.value))}
        />
      );
    case "suggest": {
      const suggestions = field.suggestionsOf(values);
      return (
        <>
          <Input
            id={id}
            list={suggestions.length ? `${id}-options` : undefined}
            value={asString(raw)}
            onChange={(event) => onChange(event.target.value)}
          />
          {suggestions.length > 0 && (
            <datalist
              id={`${id}-options`}
              data-testid={`${field.name}-options`}
            >
              {suggestions.map((suggestion) => (
                <option key={suggestion} value={suggestion} />
              ))}
            </datalist>
          )}
        </>
      );
    }
    case "pictograms":
      return (
        <PictogramPicker value={asString(raw)} onChange={onChange} />
      );
    case "file":
      return (
        <SingleFilePicker
          value={(raw as DocumentFile | undefined) ?? undefined}
          onChange={onChange}
        />
      );
    case "files":
      return (
        <FilesPicker
          value={Array.isArray(raw) ? (raw as DocumentFile[]) : []}
          onChange={onChange}
        />
      );
    case "month":
      return (
        <Input
          id={id}
          type="month"
          value={asString(raw)}
          onChange={(event) => onChange(event.target.value)}
        />
      );
    case "date":
      return (
        <Input
          id={id}
          type="date"
          value={asString(raw)}
          onChange={(event) => onChange(event.target.value)}
        />
      );
    case "email":
    case "tel":
    case "text":
    default:
      return (
        <Input
          id={id}
          type={
            field.kind === "email"
              ? "email"
              : field.kind === "tel"
                ? "tel"
                : "text"
          }
          value={asString(raw)}
          onChange={(event) => onChange(event.target.value)}
        />
      );
  }
}

const GHS_OPTIONS = [
  { code: "GHS01", file: "/ghs/bomb.svg", labelKey: "ghs.explosive" },
  { code: "GHS02", file: "/ghs/flamme.svg", labelKey: "ghs.flammable" },
  { code: "GHS03", file: "/ghs/rondflam.svg", labelKey: "ghs.oxidizing" },
  { code: "GHS04", file: "/ghs/bottle.svg", labelKey: "ghs.gas" },
  { code: "GHS05", file: "/ghs/acid.svg", labelKey: "ghs.corrosive" },
  { code: "GHS06", file: "/ghs/skull.svg", labelKey: "ghs.toxic" },
  { code: "GHS07", file: "/ghs/exclam.svg", labelKey: "ghs.healthHazard" },
  { code: "GHS08", file: "/ghs/silhouette.svg", labelKey: "ghs.healthSerious" },
  { code: "GHS09", file: "/ghs/pollu.svg", labelKey: "ghs.environment" },
] as const;

/** Gefahrenpiktogramme als klickbare Bilder; mehrere koennen gewaehlt werden. */
function PictogramPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const t = useT();
  const selected = value
    .split(",")
    .map((entry) => entry.trim().split(" ")[0])
    .filter(Boolean);

  const toggle = (code: string) => {
    const next = selected.includes(code)
      ? selected.filter((entry) => entry !== code)
      : [...selected, code];
    onChange(
      GHS_OPTIONS.filter((option) => next.includes(option.code))
        .map((option) => option.code)
        .join(", "),
    );
  };

  return (
    <div className="grid grid-cols-3 gap-2" data-testid="pictogram-picker">
      {GHS_OPTIONS.map((option) => {
        const active = selected.includes(option.code);
        return (
          <button
            key={option.code}
            type="button"
            aria-pressed={active}
            onClick={() => toggle(option.code)}
            className={cn(
              "flex flex-col items-center gap-1 rounded-lg border p-2 text-center transition",
              active
                ? "border-red-500 bg-red-50 ring-2 ring-red-300"
                : "bg-card hover:bg-muted",
            )}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={option.file}
              alt={t(option.labelKey)}
              className="size-12 object-contain"
            />
            <span className="text-[11px] font-medium leading-tight">
              {t(option.labelKey)}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** Eine Datei direkt im Formular hochladen. */
function SingleFilePicker({
  value,
  onChange,
}: {
  value?: DocumentFile;
  onChange: (value: DocumentFile | undefined) => void;
}) {
  const t = useT();
  const { settings } = useSettings();
  const inputRef = useRef<HTMLInputElement>(null);

  const addFile = async (files: FileList | null) => {
    const selected = files?.[0];
    if (!selected) return;
    const user = settings.profileName || settings.companyName;
    onChange(await documentFromFile(selected, user));
  };

  return (
    <div className="flex flex-col gap-2" data-testid="file-picker">
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="self-start"
        onClick={() => inputRef.current?.click()}
      >
        <Upload className="size-4" aria-hidden />
        {t("action.upload")}
      </Button>
      <input
        ref={inputRef}
        type="file"
        accept={LINKED_DOCUMENT_ACCEPT}
        className="hidden"
        onChange={(event) => {
          void addFile(event.target.files);
          event.target.value = "";
        }}
      />
      {value && (
        <div className="flex items-center gap-2 rounded-lg border p-2 text-sm">
          <span className="min-w-0 flex-1 truncate">{value.name}</span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={t("action.download")}
            onClick={() => downloadDataUrl(value.url, value.name)}
          >
            <Download className="size-4" aria-hidden />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={t("action.delete")}
            onClick={() => onChange(undefined)}
          >
            <Trash2 className="size-4 text-destructive" aria-hidden />
          </Button>
        </div>
      )}
    </div>
  );
}

/** Datei-Upload direkt im Formular; die Dateien bleiben am Eintrag. */
function FilesPicker({
  value,
  onChange,
}: {
  value: DocumentFile[];
  onChange: (value: DocumentFile[]) => void;
}) {
  const t = useT();
  const { settings } = useSettings();
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const user = settings.profileName || settings.companyName;
    const uploaded = await Promise.all(
      Array.from(files).map((file) => documentFromFile(file, user)),
    );
    onChange([...value, ...uploaded]);
  };

  return (
    <div className="flex flex-col gap-2" data-testid="files-picker">
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="self-start"
        onClick={() => inputRef.current?.click()}
      >
        <Upload className="size-4" aria-hidden />
        {t("action.upload")}
      </Button>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={LINKED_DOCUMENT_ACCEPT}
        className="hidden"
        onChange={(event) => {
          void addFiles(event.target.files);
          event.target.value = "";
        }}
      />
      {value.length > 0 && (
        <ul className="divide-y rounded-lg border">
          {value.map((file) => (
            <li
              key={file.id}
              className="flex items-center gap-2 p-2 text-sm"
            >
              <span className="min-w-0 flex-1 truncate">{file.name}</span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={t("action.download")}
                onClick={() => downloadDataUrl(file.url, file.name)}
              >
                <Download className="size-4" aria-hidden />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={t("action.delete")}
                onClick={() =>
                  onChange(value.filter((entry) => entry.id !== file.id))
                }
              >
                <Trash2 className="size-4" aria-hidden />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
