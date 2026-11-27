'use client';

/**
 * Rechnungs-Assistent: Rechnung automatisch aus der erbrachten Arbeit.
 *
 * Kunde und Liegenschaft waehlen, als Grundlage eine Offerte (Positionen
 * werden uebernommen) oder einen verrechenbaren Rapport (Arbeitszeit,
 * Material und Stundensatz wie bei «Rechnung aus Rapport») heranziehen –
 * oder frei starten. Stunden, Mengen und Preise sind vor dem Erstellen
 * bearbeitbar; fertig ist die Rechnung als Entwurf inklusive Schweizer
 * QR-Referenz und PDF-Vorschau.
 */
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FileText, Printer, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useCollection, useCollectionItems } from '@/lib/data/store';
import { useT } from '@/lib/i18n/provider';
import { useSettings } from '@/lib/settings/provider';
import { referenceFor } from '@/lib/invoices/swiss-qr';
import { invoiceItemsFromReport } from '@/lib/reports/to-invoice';
import { useInvoicePdf } from '@/lib/invoices/use-invoice-pdf';
import { hourlyRateFor } from '@/lib/reports/hourly-rate';
import { lineItemTotals } from '@/components/module/line-item-editor';
import { formatMoney, today } from '@/lib/utils/format';
import { newId } from '@/lib/utils/id';
import { Invoice, LineItem } from '@/lib/types';

const FREE = '__free';

const inDays = (days: number): string => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
};

export function InvoiceWizardButton() {
  const router = useRouter();
  const t = useT();
  const { settings } = useSettings();
  const invoices = useCollection('invoices');
  const reportsCollection = useCollection('reports');
  const pdf = useInvoicePdf();
  const customers = useCollectionItems('customers');
  const properties = useCollectionItems('properties');
  const quotes = useCollectionItems('quotes');
  const orders = useCollectionItems('orders');
  const reports = useCollectionItems('reports');
  const users = useCollectionItems('users');
  const suppliers = useCollectionItems('suppliers');

  const [open, setOpen] = useState(false);
  const [customerId, setCustomerId] = useState('');
  const [propertyId, setPropertyId] = useState('');
  const [source, setSource] = useState(FREE);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(today());
  const [dueDate, setDueDate] = useState(inDays(30));
  const [rows, setRows] = useState<LineItem[]>([]);

  const customerProperties = useMemo(
    () => properties.filter((p) => !customerId || p.customerId === customerId),
    [properties, customerId],
  );

  /** Moegliche Grundlagen: Offerten und verrechenbare Rapporte dieser Liegenschaft. */
  const sources = useMemo(() => {
    const scoped = (id: string) => !propertyId || id === propertyId;
    const result: {
      id: string;
      label: string;
      quoteId: string;
      orderId: string;
      reportId: string;
      title: string;
      items: LineItem[];
    }[] = [
      ...quotes
        .filter((q) => (!customerId || q.customerId === customerId) && scoped(q.propertyId))
        .map((q) => ({
          id: `quote:${q.id}`,
          label: `${t('module.quotes.singular')} ${q.number} · ${q.title}`,
          quoteId: q.id,
          orderId: '',
          reportId: '',
          title: q.title,
          items: q.items,
        })),
    ];
    reports
      .filter(
        (r) =>
          r.billable !== false &&
          !r.invoicedInvoiceId &&
          (!customerId || r.customerId === customerId) &&
          scoped(r.propertyId),
      )
      .forEach((r) => {
        const order = orders.find((entry) => entry.id === r.orderId);
        const user = users.find((entry) => entry.id === order?.assigneeUserId);
        const supplier = suppliers.find((entry) => entry.id === order?.supplierId);
        const items = invoiceItemsFromReport(
          r,
          r.title || r.number,
          settings.vatRate,
          hourlyRateFor({
            explicit: r.hourlyRate ?? order?.hourlyRate,
            user,
            supplier,
            settings,
          }),
          [],
          order
            ? { start: order.workStart, end: order.workEnd, breakMinutes: order.breakMinutes }
            : undefined,
        );
        result.push({
          id: `report:${r.id}`,
          label: `${t('module.reports.singular')} ${r.number} · ${r.title}`,
          quoteId: order?.quoteId ?? '',
          orderId: r.orderId,
          reportId: r.id,
          title: r.title || r.number,
          items,
        });
      });
    return result;
  }, [customerId, orders, propertyId, quotes, reports, settings, suppliers, t, users]);

  const picked = sources.find((s) => s.id === source);

  /** Grundlage waehlen: Positionen und Titel in die bearbeitbare Form uebernehmen. */
  const pickSource = (id: string) => {
    setSource(id);
    const entry = sources.find((s) => s.id === id);
    setRows((entry?.items ?? []).map((item) => ({ ...item, id: newId('li') })));
    if (entry?.title) setTitle(entry.title);
  };

  const patchRow = (id: string, patch: Partial<LineItem>) =>
    setRows((current) => current.map((row) => (row.id === id ? { ...row, ...patch } : row)));

  const addRow = () =>
    setRows((current) => [
      ...current,
      {
        id: newId('li'),
        position: current.length + 1,
        description: '',
        quantity: 1,
        unit: 'Stk',
        unitPrice: 0,
        vatRate: settings.vatRate,
      },
    ]);

  const removeRow = (id: string) => setRows((current) => current.filter((row) => row.id !== id));

  const total = lineItemTotals(rows).gross;
  const property = properties.find((p) => p.id === propertyId);

  const reset = () => {
    setCustomerId('');
    setPropertyId('');
    setSource(FREE);
    setTitle('');
    setDate(today());
    setDueDate(inDays(30));
    setRows([]);
  };

  const create = async () => {
    if (!customerId) {
      toast.error(t('invoiceWizard.missing'));
      return;
    }
    const items = rows
      .map((row, index) => ({ ...row, position: index + 1 }))
      .filter((row) => row.description.trim() !== '');
    const payment = {
      recipient: settings.companyName,
      address: settings.companyAddress,
      iban: settings.paymentIban,
      qrIban: settings.paymentQrIban,
      bank: settings.paymentBank,
      bic: settings.paymentBic,
      referenceType: settings.paymentReferenceType,
    };
    const entity = invoices.create(
      {
        title: title.trim() || `${t('module.invoices.singular')} – ${property?.name ?? ''}`,
        status: 'draft',
        customerId,
        propertyId,
        orderId: picked?.orderId ?? '',
        quoteId: picked?.quoteId ?? '',
        reportId: picked?.reportId ?? '',
        supplierId: '',
        category: 'service',
        date,
        dueDate,
        paidAt: '',
        items,
        currency: settings.currency || 'CHF',
        qrReference: '',
        payment,
      } as Omit<Invoice, 'id' | 'number'>,
      settings.profileName || settings.companyName,
    );
    const qrReference = referenceFor(entity.number, payment);
    invoices.update(entity.id, { qrReference } as never);

    /** Bei Rapport-Grundlage den Rapport als verrechnet markieren. */
    if (picked?.reportId) {
      reportsCollection.update(picked.reportId, {
        invoicedAt: new Date().toISOString(),
        invoicedInvoiceId: entity.id,
      });
    }

    setOpen(false);
    reset();
    toast.success(t('invoiceWizard.created'));
    router.push(`/invoices/${entity.id}`);
    void pdf.open({ ...entity, qrReference, items, dueDate });
  };

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)} data-testid="invoice-wizard-open">
        <FileText className="size-4" aria-hidden />
        {t('invoiceWizard.open')}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{t('invoiceWizard.title')}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="grid gap-1.5 sm:grid-cols-2">
              <div className="grid gap-1.5">
                <Label>{t('offer.customer')}</Label>
                <Select
                  value={customerId}
                  onValueChange={(v) => {
                    setCustomerId(v);
                    setPropertyId('');
                    pickSource(FREE);
                  }}
                >
                  <SelectTrigger data-testid="invoice-wizard-customer">
                    <SelectValue placeholder={t('offerWizard.pickCustomer')} />
                  </SelectTrigger>
                  <SelectContent>
                    {customers.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-1.5">
                <Label>{t('offer.object')}</Label>
                <Select
                  value={propertyId}
                  onValueChange={(v) => {
                    setPropertyId(v);
                    pickSource(FREE);
                  }}
                >
                  <SelectTrigger data-testid="invoice-wizard-property">
                    <SelectValue placeholder={t('offerWizard.pickProperty')} />
                  </SelectTrigger>
                  <SelectContent>
                    {customerProperties.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid gap-1.5">
              <Label>{t('invoiceWizard.source')}</Label>
              <Select value={source} onValueChange={pickSource}>
                <SelectTrigger data-testid="invoice-wizard-source">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={FREE}>{t('invoiceWizard.free')}</SelectItem>
                  {sources.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5 sm:grid-cols-3">
              <div className="grid gap-1.5">
                <Label>{t('common.title')}</Label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={`${t('module.invoices.singular')} – ${property?.name ?? ''}`}
                  data-testid="invoice-wizard-title"
                />
              </div>
              <div className="grid gap-1.5">
                <Label>{t('common.date')}</Label>
                <Input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  data-testid="invoice-wizard-date"
                />
              </div>
              <div className="grid gap-1.5">
                <Label>{t('invoice.dueDate')}</Label>
                <Input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  data-testid="invoice-wizard-due"
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label>{t('invoiceWizard.positions')}</Label>
              {rows.length === 0 ? (
                <p className="text-sm text-muted-foreground">{t('invoiceWizard.noPositions')}</p>
              ) : null}
              {rows.map((row) => (
                <div key={row.id} className="flex items-center gap-2">
                  <Input
                    className="min-w-0 flex-1"
                    value={row.description}
                    onChange={(e) => patchRow(row.id, { description: e.target.value })}
                    placeholder={t('common.description')}
                  />
                  <Input
                    type="number"
                    min={0}
                    step={0.5}
                    className="w-20 text-right"
                    value={row.quantity}
                    onChange={(e) => patchRow(row.id, { quantity: Number(e.target.value) })}
                    title={t('invoiceWizard.qtyHint')}
                  />
                  <Input
                    className="w-16"
                    value={row.unit}
                    onChange={(e) => patchRow(row.id, { unit: e.target.value })}
                  />
                  <Input
                    type="number"
                    min={0}
                    step={0.5}
                    className="w-24 text-right"
                    value={row.unitPrice}
                    onChange={(e) => patchRow(row.id, { unitPrice: Number(e.target.value) })}
                    title={t('common.price')}
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeRow(row.id)}
                    aria-label={t('action.delete')}
                  >
                    <Trash2 className="size-4" aria-hidden />
                  </Button>
                </div>
              ))}
              <Button variant="outline" size="sm" className="justify-self-start" onClick={addRow}>
                {t('invoiceWizard.addPosition')}
              </Button>
            </div>
            <p className="text-sm font-medium">
              {t('invoiceWizard.total')}: {formatMoney(total, settings.currency || 'CHF')}
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              {t('action.cancel')}
            </Button>
            <Button onClick={() => void create()} data-testid="invoice-wizard-create">
              <Printer className="size-4" aria-hidden />
              {t('invoiceWizard.create')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
