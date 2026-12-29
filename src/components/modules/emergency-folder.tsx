'use client';

/**
 * Notfall-Ordner der Liegenschaft.
 *
 * Ein PDF-Aushang mit den wichtigsten Kontakten im Notfall: Hauswart,
 * Pikett und alle erfassten Lieferanten mit Telefonnummern. Zum
 * Ausdrucken und Aufhaengen im Treppenhaus.
 */
import { useState } from 'react';
import { FileDown, FileText } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { useT } from '@/lib/i18n/provider';
import { useSettings } from '@/lib/settings/provider';
import { useCollectionItems } from '@/lib/data/store';
import { logoOf } from '@/lib/branding/logo';
import { SUPPLIER_CATEGORY_OPTIONS } from '@/lib/schema';
import { Property } from '@/lib/types';
import { formatDate } from '@/lib/utils/format';

export function EmergencyFolder({ property }: { property: Property }) {
  const t = useT();
  const { settings } = useSettings();
  const suppliers = useCollectionItems('suppliers');
  const [busy, setBusy] = useState(false);

  const produce = async (action: 'open' | 'download') => {
    setBusy(true);
    try {
      const [{ buildDocumentPdf, documentPdfFileName }, output] = await Promise.all([
        import('@/lib/pdf/document-pdf'),
        import('@/lib/pdf/output'),
      ]);
      const address = settings.companyAddress;
      const propertyLine = [
        property.name || property.number,
        [property.address.street, [property.address.zip, property.address.city].filter(Boolean).join(' ')]
          .filter(Boolean)
          .join(', '),
      ]
        .filter(Boolean)
        .join(' · ');
      const active = suppliers.filter((supplier) => supplier.status !== 'inactive' && !supplier.deletedAt);
      const rows = active.map((supplier) => {
        const categoryOption = SUPPLIER_CATEGORY_OPTIONS.find((o) => o.value === supplier.category);
        const category = categoryOption ? t(categoryOption.labelKey) : supplier.category;
        return [
          category || '–',
          supplier.name,
          [supplier.contactPerson].filter(Boolean).join(' '),
          [supplier.phone, supplier.mobile].filter(Boolean).join(' / ') || '–',
        ];
      });
      const kind = t('emergency.title');
      const doc = await buildDocumentPdf(
        {
          kind,
          title: propertyLine,
          number: property.number,
          date: formatDate(new Date().toISOString().slice(0, 10), settings.language),
          status: '',
          sections: [
            {
              kind: 'pairs',
              title: t('emergency.oncallTitle'),
              pairs: [
                { label: t('emergency.contact'), value: settings.companyName || 'Facility365' },
                {
                  label: t('emergency.phone'),
                  value: [settings.companyPhone, settings.companyEmail].filter(Boolean).join(' · ') || '–',
                },
                { label: t('module.properties.singular'), value: propertyLine },
              ],
            },
            rows.length
              ? {
                  kind: 'table' as const,
                  title: t('emergency.suppliers'),
                  head: [t('common.category'), t('common.name'), t('emergency.contact'), t('emergency.phone')],
                  rows,
                }
              : { kind: 'text' as const, title: t('emergency.suppliers'), text: t('emergency.none') },
          ],
        },
        {
          companyName: settings.companyName || 'Facility365',
          companyAddress: [address.street, [address.zip, address.city].filter(Boolean).join(' ')]
            .filter(Boolean)
            .join(', '),
          companyContact: [settings.companyPhone, settings.companyEmail].filter(Boolean).join(' · '),
          logo: logoOf(settings.companyLogo),
          createdLabel: t('pdf.created'),
          pageLabel: t('pdf.page'),
          createdAt: formatDate(new Date().toISOString().slice(0, 10), settings.language),
        },
      );
      const fileName = documentPdfFileName({
        kind,
        title: propertyLine,
        number: property.number,
        date: '',
        status: '',
        sections: [],
      });
      if (action === 'open') output.openPdf(doc);
      else output.downloadPdf(doc, fileName);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col items-start gap-4 rounded-xl border bg-card p-4">
      <h3 className="font-medium">{t('emergency.title')}</h3>
      <p className="text-sm text-muted-foreground">{t('emergency.hint')}</p>
      <div className="flex gap-2">
        <Button size="sm" disabled={busy} onClick={() => void produce('open')}>
          <FileText className="size-4" aria-hidden />
          {t('emergency.open')}
        </Button>
        <Button size="sm" variant="outline" disabled={busy} onClick={() => void produce('download')}>
          <FileDown className="size-4" aria-hidden />
          {t('emergency.download')}
        </Button>
      </div>
    </div>
  );
}
