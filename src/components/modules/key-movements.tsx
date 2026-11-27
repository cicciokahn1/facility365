'use client';

import { useState } from 'react';
import { AlertTriangle, ArrowDownLeft, ArrowUpRight, Printer, Trash2 } from 'lucide-react';

import { EmptyState } from '@/components/common/empty-state';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { TranslationKey } from '@/lib/i18n/dictionary';
import { useT } from '@/lib/i18n/provider';
import { useSettings } from '@/lib/settings/provider';
import { Issuable, KeyMovement } from '@/lib/types';
import { formatDate, today } from '@/lib/utils/format';
import { newId } from '@/lib/utils/id';

export type MovementLabels = {
  issuedTo: TranslationKey;
  movements: TranslationKey;
  movementType: TranslationKey;
  person: TranslationKey;
  issue: TranslationKey;
  takeBack: TranslationKey;
  movementsEmpty: TranslationKey;
  historyIssued: TranslationKey;
  historyReturned: TranslationKey;
};

const defaultMovementLabels: MovementLabels = {
  issuedTo: 'keys.issuedTo',
  movements: 'keys.movements',
  movementType: 'keys.movementType',
  person: 'keys.person',
  issue: 'keys.issue',
  takeBack: 'keys.takeBack',
  movementsEmpty: 'keys.movementsEmpty',
  historyIssued: 'keys.historyIssued',
  historyReturned: 'keys.historyReturned',
};

const esc = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * Bewegungen eines ausgegebenen Gegenstands.
 *
 * Ausgabe und Ruecknahme laufen ueber dieselbe Liste: jede Bewegung haelt
 * Person, Datum und Bemerkung fest und setzt zugleich Status, Ausgabe an,
 * Ausgabedatum und Rueckgabe. Jede Bewegung kann als Beleg mit
 * Unterschriftsfeldern gedruckt werden; ein Verlust wird als eigene
 * Bewegung mit Status "lost" erfasst.
 */
export function KeyMovements<T extends Issuable>({
  entity,
  onChange,
  labels = defaultMovementLabels,
}: {
  entity: T;
  onChange: (values: Partial<T>, action?: string) => void;
  labels?: MovementLabels;
}) {
  const t = useT();
  const { settings } = useSettings();
  const issued = entity.status === 'issued';
  const [person, setPerson] = useState('');
  const [date, setDate] = useState(today());
  const [note, setNote] = useState('');

  const named = entity as Issuable & { title?: string; number?: string; keyNumber?: string };
  const itemName = [named.title, named.keyNumber].filter(Boolean).join(' · ') || named.number || '';

  const append = (movement: KeyMovement, values: Partial<T>, action: string) => {
    onChange({ ...values, movements: [...entity.movements, movement] } as Partial<T>, action);
    setPerson('');
    setNote('');
    setDate(today());
  };

  const issue = () => {
    const name = person.trim();
    if (!name) return;
    append(
      { id: newId('movement'), type: 'issue', date, person: name, note: note.trim() },
      { status: 'issued', issuedTo: name, issuedAt: date, returnedAt: '' } as Partial<T>,
      labels.historyIssued,
    );
  };

  const takeBack = () => {
    append(
      { id: newId('movement'), type: 'return', date, person: entity.issuedTo, note: note.trim() },
      { status: 'available', returnedAt: date } as Partial<T>,
      labels.historyReturned,
    );
  };

  const reportLoss = () => {
    append(
      { id: newId('movement'), type: 'lost', date, person: entity.issuedTo, note: note.trim() },
      { status: 'lost' } as Partial<T>,
      'keys.historyLost',
    );
  };

  const movementLabel = (movement: KeyMovement) =>
    movement.type === 'issue'
      ? t(labels.issue)
      : movement.type === 'lost'
        ? t('keys.movementLost')
        : t(labels.takeBack);

  const printReceipt = (movement: KeyMovement) => {
    const titleKey =
      movement.type === 'issue'
        ? 'keys.receiptIssue'
        : movement.type === 'lost'
          ? 'keys.receiptLost'
          : 'keys.receiptReturn';
    const win = window.open('', '_blank');
    if (!win) return;
    win.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(
      t(titleKey),
    )}</title><style>
      @page { size: A4 portrait; margin: 2cm; }
      body { font-family: Arial, sans-serif; color: #111; }
      h1 { font-size: 20pt; margin: 0 0 24px; }
      table { border-collapse: collapse; width: 100%; margin-bottom: 32px; }
      td { border: 1px solid #999; padding: 8px 10px; font-size: 11pt; }
      td:first-child { width: 35%; font-weight: bold; background: #f2f2f2; }
      .sig { margin-top: 56px; display: flex; gap: 48px; }
      .sig div { flex: 1; border-top: 1px solid #111; padding-top: 6px; font-size: 10pt; }
      .foot { margin-top: 40px; font-size: 9pt; color: #555; }
    </style></head><body>
      <h1>${esc(t(titleKey))}</h1>
      <table>
        <tr><td>${esc(t('keys.receiptItem'))}</td><td>${esc(itemName)}</td></tr>
        <tr><td>${esc(t('keys.movementType'))}</td><td>${esc(movementLabel(movement))}</td></tr>
        <tr><td>${esc(t('common.date'))}</td><td>${esc(formatDate(movement.date, settings.language))}</td></tr>
        <tr><td>${esc(t(labels.person))}</td><td>${esc(movement.person)}</td></tr>
        ${movement.note ? `<tr><td>${esc(t('common.notes'))}</td><td>${esc(movement.note)}</td></tr>` : ''}
      </table>
      <div class="sig">
        <div>${esc(t('keys.signatureIssuer'))}</div>
        <div>${esc(t('keys.signatureReceiver'))}</div>
      </div>
      <p class="foot">Facility365 · ${esc(t(titleKey))} · ${esc(
        formatDate(today(), settings.language),
      )}</p>
    </body></html>`);
    win.document.close();
    win.onload = () => win.print();
  };

  return (
    <section className="flex flex-col gap-4" data-testid="key-movements">
      <div className="grid gap-3 rounded-xl border bg-card p-4 sm:grid-cols-3">
        {issued ? (
          <div className="sm:col-span-3">
            <p className="text-sm">
              {t(labels.issuedTo)}: <span className="font-medium">{entity.issuedTo}</span>
              {entity.issuedAt ? ` · ${formatDate(entity.issuedAt, settings.language)}` : ''}
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="movement-person">{t(labels.issuedTo)}</Label>
            <Input
              id="movement-person"
              value={person}
              onChange={(event) => setPerson(event.target.value)}
              data-testid="movement-person"
            />
          </div>
        )}
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="movement-date">{t('common.date')}</Label>
          <Input
            id="movement-date"
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            data-testid="movement-date"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="movement-note">{t('common.notes')}</Label>
          <Input
            id="movement-note"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            data-testid="movement-note"
          />
        </div>
        <div className="flex items-end gap-2">
          {issued ? (
            <>
              <Button onClick={takeBack} data-testid="movement-return">
                <ArrowDownLeft className="size-4" aria-hidden />
                {t(labels.takeBack)}
              </Button>
              <Button variant="outline" onClick={reportLoss} data-testid="movement-lost">
                <AlertTriangle className="size-4" aria-hidden />
                {t('keys.reportLost')}
              </Button>
            </>
          ) : (
            <Button onClick={issue} data-testid="movement-issue">
              <ArrowUpRight className="size-4" aria-hidden />
              {t(labels.issue)}
            </Button>
          )}
        </div>
      </div>

      {entity.movements.length === 0 ? (
        <EmptyState icon={ArrowUpRight} titleKey={labels.movementsEmpty} />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-sm">
            <thead>
              <tr className="border-b text-left text-xs text-muted-foreground">
                <th className="py-2 pr-3 font-medium">{t('common.date')}</th>
                <th className="py-2 pr-3 font-medium">{t(labels.movementType)}</th>
                <th className="py-2 pr-3 font-medium">{t(labels.person)}</th>
                <th className="py-2 pr-3 font-medium">{t('common.notes')}</th>
                <th className="py-2" />
              </tr>
            </thead>
            <tbody>
              {[...entity.movements].reverse().map((movement) => (
                <tr key={movement.id} className="border-b last:border-0" data-testid="key-movement">
                  <td className="py-2 pr-3">{formatDate(movement.date, settings.language)}</td>
                  <td className="py-2 pr-3">{movementLabel(movement)}</td>
                  <td className="py-2 pr-3">{movement.person}</td>
                  <td className="py-2 pr-3">{movement.note}</td>
                  <td className="py-2 whitespace-nowrap">
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label={t('keys.printReceipt')}
                      title={t('keys.printReceipt')}
                      onClick={() => printReceipt(movement)}
                    >
                      <Printer className="size-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label={t('action.delete')}
                      onClick={() =>
                        onChange({
                          movements: entity.movements.filter((entry) => entry.id !== movement.id),
                        } as Partial<T>)
                      }
                    >
                      <Trash2 className="size-4 text-destructive" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
