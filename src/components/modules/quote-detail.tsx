'use client';

import { useRouter } from 'next/navigation';
import { ClipboardList, Printer } from 'lucide-react';
import { toast } from 'sonner';

import { EntityDetail } from '@/components/module/entity-detail';
import { LineItemEditor } from '@/components/module/line-item-editor';
import { Button } from '@/components/ui/button';
import { useT } from '@/lib/i18n/provider';
import { useOrderFromQuote } from '@/lib/quotes/to-order';
import { useCollectionItems } from '@/lib/data/store';
import { useSettings } from '@/lib/settings/provider';
import { openOfferPrint } from '@/lib/quotes/offer-print';

export function QuoteDetail({ id }: { id: string }) {
  const t = useT();
  const router = useRouter();
  const orders = useOrderFromQuote();
  const { settings } = useSettings();
  const customers = useCollectionItems('customers');
  const properties = useCollectionItems('properties');
  const maintenances = useCollectionItems('maintenances');
  const buildings = useCollectionItems('buildings');
  const assets = useCollectionItems('assets');

  return (
    <EntityDetail
      collection="quotes"
      id={id}
      headerExtra={(quote) => {
        const property = properties.find((p) => p.id === quote.propertyId);
        const tasks = property
          ? maintenances.filter((m) => m.propertyId === property.id)
          : [];
        const print = (
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              openOfferPrint({
                quote,
                customer: customers.find((c) => c.id === quote.customerId),
                property,
                tasks,
                buildings,
                assets,
                settings,
                t,
                includeRoster: tasks.length > 0,
              })
            }
            data-testid="quote-print"
          >
            <Printer className="size-4" aria-hidden />
            {t('offer.print')}
          </Button>
        );
        const existing = orders.existing(quote.id);
        /** Der Weg beginnt erst mit der Annahme; vorher gibt es nur den Druck. */
        if (quote.status !== 'accepted' && !existing) {
          return <div className="flex gap-2">{print}</div>;
        }
        return (
          <div className="flex gap-2">
            {print}
          <Button
            size="sm"
            variant={existing ? 'outline' : 'default'}
            onClick={() => {
              if (existing) {
                router.push(`/orders/${existing.id}`);
                return;
              }
              const order = orders.create(quote);
              toast.success(t('quote.orderCreated'), { description: t('quote.orderHint') });
              router.push(`/orders/${order.id}`);
            }}
            data-testid="quote-create-order"
          >
            <ClipboardList className="size-4" aria-hidden />
            {existing ? t('quote.openOrder') : t('quote.createOrder')}
          </Button>
          </div>
        );
      }}
      extraTabs={(quote, update) => [
        {
          value: 'items',
          labelKey: 'tab.items',
          content: (
            <LineItemEditor
              items={quote.items}
              currency={quote.currency || 'CHF'}
              onChange={(items) => update({ items })}
            />
          ),
        },
      ]}
    />
  );
}
