"use client";

/**
 * Erledigt-Logik fuer Auftrag, Wartung, Schaden, Reinigungsaufgabe und die
 * Kontrollmodule.
 *
 * Ueberall derselbe Ablauf: Status auf erledigt, Tag des Abschlusses setzen,
 * Eintrag in der Historie. Damit verschwindet der Datensatz aus den offenen
 * und faelligen Listen samt Dashboard, bleibt aber vollstaendig erhalten.
 */
import { useCallback } from "react";
import { toast } from "sonner";

import { useT } from "@/lib/i18n/provider";

import { nextCleaningDate } from "@/lib/cleaning/schedule";
import { useCollection } from "@/lib/data/store";
import { useCompleteStore } from "@/lib/data/store";
import { useSettings } from "@/lib/settings/provider";
import { notifyTenantDone } from "@/lib/integrations/microsoft/tenant-notify";
import type { Property } from "@/lib/types";
import { useCurrentUser } from "@/lib/settings/provider";
import {
  CleaningTask,
  CleaningPlan,
  Damage,
  FireCheck,
  Inspection,
  Maintenance,
  Order,
  PlaygroundCheck,
  RcdCheck,
  Ticket,
} from "@/lib/types";
import { today } from "@/lib/utils/format";

export type CompletableKey =
  | "orders"
  | "maintenances"
  | "damages"
  | "cleaningtasks"
  | "inspections"
  | "firechecks"
  | "playgroundchecks"
  | "rcd"
  | "tickets";

/** Werte, die ein Abschluss je Modul setzt. */
const doneValues = {
  orders: (): Partial<Order> => ({ status: "done", completedAt: today() }),
  maintenances: (maintenance: Maintenance): Partial<Maintenance> => ({
    status: "done",
    completedAt: today(),
    lastDate: today(),
    nextDate: nextMaintenanceDate(today(), maintenance.interval),
  }),
  damages: (): Partial<Damage> => ({ status: "fixed", fixedAt: today() }),
  cleaningtasks: (): Partial<CleaningTask> => ({
    status: "done",
    completedAt: today(),
  }),
  inspections: (inspection: Inspection): Partial<Inspection> => ({
    status: "done",
    completedAt: today(),
    nextDate: nextControlDate(today(), inspection.interval),
  }),
  firechecks: (check: FireCheck): Partial<FireCheck> => ({
    status: "done",
    completedAt: today(),
    nextDate: nextControlDate(today(), check.interval),
  }),
  playgroundchecks: (check: PlaygroundCheck): Partial<PlaygroundCheck> => ({
    status: "done",
    completedAt: today(),
    nextDate: nextControlDate(today(), check.interval),
  }),
  rcd: (check: RcdCheck): Partial<RcdCheck> => ({
    status: "done",
    completedAt: today(),
    nextDate: nextControlDate(today(), check.interval),
  }),
  tickets: (): Partial<Ticket> => ({ status: "done", closedAt: today() }),
};

function nextMaintenanceDate(
  date: string,
  interval: Maintenance["interval"],
): string {
  const next = new Date(`${date}T00:00:00`);
  const months =
    interval === "monthly"
      ? 1
      : interval === "quarterly"
        ? 3
        : interval === "semiannual"
          ? 6
          : interval === "biennial"
            ? 24
            : 12;
  next.setMonth(next.getMonth() + months);
  return next.toISOString().slice(0, 10);
}

const nextControlDate = (
  date: string,
  interval: Maintenance["interval"],
): string => nextMaintenanceDate(date, interval);

/** Erledigte Zustaende; sie zaehlen nirgends mehr als offen oder faellig. */
const doneStatuses: Record<CompletableKey, string[]> = {
  orders: ["done", "invoiced"],
  maintenances: ["done"],
  damages: ["fixed", "rejected"],
  cleaningtasks: ["done"],
  inspections: ["done"],
  firechecks: ["done"],
  playgroundchecks: ["done"],
  rcd: ["done"],
  tickets: ["done", "closed"],
};

/** Wahr, wenn ein Modul den Abschluss mit einem Klick kennt. */
export const isCompletable = (
  collection: string,
): collection is CompletableKey => collection in doneStatuses;

/** Wahr, sobald der Datensatz abgeschlossen ist. */
export const isDone = (collection: CompletableKey, status: string): boolean =>
  doneStatuses[collection].includes(status);

/** Setzt den Datensatz auf erledigt; der Aufrufer liefert nur die Kennung. */
export function useMarkDone(collection: CompletableKey): (id: string) => void {
  const { items, update } = useCollection(collection);
  const cleaningPlans = useCollection("cleaningplans");
  const user = useCurrentUser();
  const store = useCompleteStore();
  const { settings } = useSettings();
  const t = useT();

  return useCallback(
    (id: string) => {
      if (collection === "maintenances") {
        const maintenance = items.find((item) => item.id === id);
        if (!maintenance) return;
        update(
          id,
          doneValues.maintenances(maintenance as Maintenance),
          "history.completed",
          user,
        );
        return;
      }
      const item = items.find((entry) => entry.id === id);
      if (!item) return;
      if (
        collection === "inspections" ||
        collection === "firechecks" ||
        collection === "playgroundchecks" ||
        collection === "rcd"
      ) {
        const values =
          collection === "inspections"
            ? doneValues.inspections(item as Inspection)
            : collection === "firechecks"
              ? doneValues.firechecks(item as FireCheck)
              : collection === "playgroundchecks"
                ? doneValues.playgroundchecks(item as PlaygroundCheck)
                : doneValues.rcd(item as RcdCheck);
        update(
          id,
          values,
          "history.completed",
          user,
        );
        return;
      }
      update(id, doneValues[collection](), "history.completed", user);
      if (collection === "damages") {
        /** Mieter mit hinterlegter E-Mail bekommen die Erledigt-Meldung
            automatisch; ohne Microsoft-Verbindung passiert nichts. */
        const damage = item as Damage;
        if (damage.reporterContact) {
          const property = store.properties.find(
            (entry) => entry.id === damage.propertyId,
          ) as Property | undefined;
          void notifyTenantDone(
            { ...damage, ...doneValues.damages() } as Damage,
            property,
            settings,
          ).then((sent) => {
            if (sent) toast.success(t("damage.mailSent"));
          });
        }
      }
      if (collection === "cleaningtasks") {
        const task = item as CleaningTask;
        const plan = cleaningPlans.items.find(
          (entry) => entry.id === task.planId,
        ) as CleaningPlan | undefined;
        if (
          plan &&
          plan.nextDate &&
          task.date &&
          plan.nextDate <= task.date
        ) {
          const next = nextCleaningDate(task.date, plan);
          if (next) {
            cleaningPlans.update(
              plan.id,
              { nextDate: next },
              "history.completed",
              user,
            );
          }
        }
      }
    },
    [cleaningPlans, collection, items, settings, store, t, update, user],
  );
}
