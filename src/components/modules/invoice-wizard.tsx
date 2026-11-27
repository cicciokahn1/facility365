'use client';

/**
 * Rechnungs-Assistent: Rechnung automatisch aus der erbrachten Arbeit.
 *
 * Kunde und Liegenschaft waehlen, als Grundlage eine Offerte (Positionen
 * werden uebernommen) oder einen verrechenbaren Rapport (Arbeitszeit,
 * Material und Stundensatz wie bei «Rechnung aus Rapport») heranziehen –
 * oder frei starten. Fertig ist die Rechnung im Entwurf inklusive
 * Schweizer QR-Referenz.
 */
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FileText, Printer } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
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
import { invoiceItemsFromReport, useInvoiceFromReport } from '@/lib/reports/to-invoice';
import { hourlyRateFor } from '@/lib/reports/hourly-rate';
import { lineItemTotals } from '@/components/module/line-item-editor';
import { formatMoney, today } from '@/lib/utils/format';
import { Invoice, LineItem } from '@/lib/types';

const FREE = '__free';

export function InvoiceWizardButton() {
  const router = useRouter();
  const t = useT();
  const { settings } = useSettings();
  const invoices = useCollection('invoices');
  const fromReport = useInvoiceFromReport();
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
          items,
        });
      });
    return result;
  }, [customerId, orders, propertyId, quotes, reports, settings, suppliers, t, users]);

  const picked = sources.find((s) => s.id === source);
  const items = picked?.items ?? [];
  const total = lineItemTotals(items).gross;
  const property = properties.find((p) => p.id === propertyId);

  const create = () => {
    if (!customerId) {
      toast.error(t('invoiceWizard.missing'));
      return;
    }
    /** Bei Rapport-Grundlage die eingebaute Logik nutzen: sie verknuepft und verbucht den Rapport. */
    const report = picked?.reportId
      ? reports.find((r) => r.id === picked.reportId)
      : undefined;
    if (report) {
      const invoice = fromReport(report, report.title || report.number);
      setOpen(false);
      setCustomerId('');
      setPropertyId('');
      setSource(FREE);
      toast.success(t('invoiceWizard.created'));
      router.push(`/invoices/${invoice.id}`);
      return;
    }
    const until = new Date();
    until.setDate(until.getDate() + 30);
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
        title: `${t('module.invoices.singular')} – ${property?.name ?? ''}`,
        status: 'draft',
        customerId,
        propertyId,
        orderId: picked?.orderId ?? '',
        quoteId: picked?.quoteId ?? '',
        reportId: '',
        supplierId: '',
        category: 'service',
        date: today(),
        dueDate: until.toISOString().slice(0, 10),
        paidAt: '',
        items,
        currency: settings.currency || 'CHF',
        qrReference: '',
        payment,
      } as Omit<Invoice, 'id' | 'number'>,
      settings.profileName || settings.companyName,
    );
    invoices.update(entity.id, {
      qrReference: referenceFor(entity.number, payment),
    } as never);
    setOpen(false);
    setCustomerId('');
    setPropertyId('');
    setSource(FREE);
    toast.success(t('invoiceWizard.created'));
    router.push(`/invoices/${entity.id}`);
  };

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)} data-testid="invoice-wizard-open">
        <FileText className="size-4" aria-hidden />
        {t('invoiceWizard.open')}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{t('invoiceWizard.title')}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="grid gap-1.5">
              <Label>{t('offer.customer')}</Label>
              <Select
                value={customerId}
                onValueChange={(v) => {
                  setCustomerId(v);
                  setPropertyId('');
                  setSource(FREE);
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
                  setSource(FREE);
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
            <div className="grid gap-1.5">
              <Label>{t('invoiceWizard.source')}</Label>
              <Select value={source} onValueChange={setSource}>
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
            {items.length > 0 ? (
              <div className="rounded-lg border p-3" data-testid="invoice-wizard-items">
                <p className="mb-2 text-xs font-semibold uppercase text-muted-foreground">
                  {t('invoiceWizard.positions')}
                </p>
                <ul className="flex flex-col gap-1 text-sm">
                  {items.map((item) => (
                    <li key={item.id} className="flex justify-between gap-3">
                      <span className="min-w-0 truncate">
                        {item.description}
                      </span>
                      <span className="shrink-0 tabular-nums">
                        {item.quantity} {item.unit} × {formatMoney(item.unitPrice, settings.currency || 'CHF')}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            <p className="text-sm font-medium">
              {t('invoiceWizard.total')}: {formatMoney(total, settings.currency || 'CHF')}
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              {t('action.cancel')}
            </Button>
            <Button onClick={create} data-testid="invoice-wizard-create">
              <Printer className="size-4" aria-hidden />
              {t('invoiceWizard.create')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
