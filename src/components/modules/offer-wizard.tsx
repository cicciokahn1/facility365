'use client';

/**
 * Offerten-Assistent: Offerte per Kästchen statt von Hand.
 *
 * Kunde und Liegenschaft waehlen, Standardleistungen ankreuzen (Preise sind
 * Richtwerte und bleiben anpassbar), optional das Pflichtenheft der
 * Liegenschaft beilegen – fertig ist die druckbare Offerte.
 */
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FileText, Printer } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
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
import { useCollection } from '@/lib/data/store';
import { useCollectionItems } from '@/lib/data/store';
import { useT } from '@/lib/i18n/provider';
import { useSettings } from '@/lib/settings/provider';
import { SERVICE_PRESETS, lineItemOf } from '@/lib/quotes/service-catalog';
import { openOfferPrint } from '@/lib/quotes/offer-print';
import { formatMoney, today } from '@/lib/utils/format';
import { Quote } from '@/lib/types';

export function OfferWizardButton() {
  const router = useRouter();
  const t = useT();
  const { settings } = useSettings();
  const quotes = useCollection('quotes');
  const customers = useCollectionItems('customers');
  const properties = useCollectionItems('properties');
  const maintenances = useCollectionItems('maintenances');
  const buildings = useCollectionItems('buildings');
  const assets = useCollectionItems('assets');

  const [open, setOpen] = useState(false);
  const [customerId, setCustomerId] = useState('');
  const [propertyId, setPropertyId] = useState('');
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [prices, setPrices] = useState<Record<string, number>>({});
  const [includeRoster, setIncludeRoster] = useState(true);

  const customerProperties = useMemo(
    () => properties.filter((p) => !customerId || p.customerId === customerId),
    [properties, customerId],
  );
  const property = properties.find((p) => p.id === propertyId);
  const customer = customers.find((c) => c.id === customerId);
  const tasks = propertyId
    ? maintenances.filter((m) => m.propertyId === propertyId)
    : [];

  const toggle = (id: string) =>
    setChecked((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const priceOf = (id: string, fallback: number) => prices[id] ?? fallback;

  const total = SERVICE_PRESETS.filter((p) => checked.has(p.id)).reduce(
    (sum, p) => sum + priceOf(p.id, p.unitPrice),
    0,
  );

  const create = () => {
    if (!customerId || !propertyId || checked.size === 0) {
      toast.error(t('offerWizard.missing'));
      return;
    }
    const until = new Date();
    until.setDate(until.getDate() + 30);
    const items = SERVICE_PRESETS.filter((p) => checked.has(p.id)).map((p, i) =>
      lineItemOf(p, i + 1, settings.vatRate || 8.1, t(p.labelKey), priceOf(p.id, p.unitPrice)),
    );
    const quote = quotes.create({
      title: `${t('offer.title')} – ${property?.name ?? ''}`,
      status: 'draft',
      customerId,
      propertyId,
      date: today(),
      validUntil: until.toISOString().slice(0, 10),
      introText: t('offer.defaultIntro'),
      items,
      currency: settings.currency || 'CHF',
    } as Omit<Quote, 'id' | 'number'>);
    setOpen(false);
    toast.success(t('offerWizard.created'));
    router.push(`/quotes/${quote.id}`);
    openOfferPrint({
      quote,
      customer,
      property,
      tasks,
      buildings,
      assets,
      settings,
      t,
      includeRoster: includeRoster && tasks.length > 0,
    });
  };

  return (
    <>
      <Button onClick={() => setOpen(true)} data-testid="offer-wizard-open">
        <FileText className="size-4" aria-hidden />
        {t('offerWizard.open')}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{t('offerWizard.title')}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="grid gap-1.5">
              <Label>{t('offer.customer')}</Label>
              <Select
                value={customerId}
                onValueChange={(v) => {
                  setCustomerId(v);
                  setPropertyId('');
                }}
              >
                <SelectTrigger data-testid="offer-wizard-customer">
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
              <Select value={propertyId} onValueChange={setPropertyId}>
                <SelectTrigger data-testid="offer-wizard-property">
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
            <div className="grid gap-2">
              <Label>{t('offerWizard.services')}</Label>
              {SERVICE_PRESETS.map((p) => {
                const active = checked.has(p.id);
                return (
                  <div key={p.id} className="flex items-center gap-3 rounded-lg border p-2.5">
                    <Checkbox
                      checked={active}
                      onCheckedChange={() => toggle(p.id)}
                      data-testid={`svc-${p.id}`}
                    />
                    <span className="flex-1 text-sm">{t(p.labelKey)}</span>
                    <Input
                      type="number"
                      min={0}
                      step={10}
                      className="h-8 w-24 text-right"
                      disabled={!active}
                      value={priceOf(p.id, p.unitPrice)}
                      onChange={(e) =>
                        setPrices((current) => ({ ...current, [p.id]: Number(e.target.value) }))
                      }
                    />
                    <span className="w-14 text-xs text-muted-foreground">CHF/{p.unit}</span>
                  </div>
                );
              })}
            </div>
            {propertyId && tasks.length > 0 && (
              <label className="flex items-center gap-3 text-sm">
                <Checkbox
                  checked={includeRoster}
                  onCheckedChange={(v) => setIncludeRoster(v === true)}
                  data-testid="offer-wizard-roster"
                />
                {t('offerWizard.includeRoster')} ({tasks.length})
              </label>
            )}
            <p className="text-sm font-medium">
              {t('offerWizard.total')}: {formatMoney(total, settings.currency || 'CHF')} /{' '}
              {t('offer.monthShort')}
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              {t('action.cancel')}
            </Button>
            <Button onClick={create} data-testid="offer-wizard-create">
              <Printer className="size-4" aria-hidden />
              {t('offerWizard.create')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
