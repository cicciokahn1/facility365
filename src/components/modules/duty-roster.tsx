'use client';

/**
 * Pflichtenheft einer Liegenschaft zum Drucken.
 *
 * Druckt eine A4-Seite mit Logo und einer Tabelle aller Wartungsleistungen
 * der Liegenschaft: Leistung, Bereich und Hauefigkeit als Kreuze in den
 * Spalten Woche / Monat / Jahr - wie die Beilage einer Hauswartungs-Offerte.
 */
import { ClipboardList } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { logoOf } from '@/lib/branding/logo';
import { useT } from '@/lib/i18n/provider';
import { useCollectionItems } from '@/lib/data/store';
import { useSettings } from '@/lib/settings/provider';
import { MaintenanceInterval, Property } from '@/lib/types';

/** Intervall -> Markierung in der passenden Spalte (Woche/Monat/Jahr). */
const FREQUENCY: Record<MaintenanceInterval, { week: string; month: string; year: string }> = {
  monthly: { week: '', month: '1×', year: '' },
  quarterly: { week: '', month: '', year: '4×' },
  semiannual: { week: '', month: '', year: '2×' },
  annual: { week: '', month: '', year: '1×' },
  biennial: { week: '', month: '', year: '0.5×' },
};

export function DutyRosterButton({ property }: { property: Property }) {
  const t = useT();
  const { settings } = useSettings();
  const maintenances = useCollectionItems('maintenances');
  const buildings = useCollectionItems('buildings');
  const assets = useCollectionItems('assets');

  const print = () => {
    const w = window.open('', '_blank', 'width=800,height=1100');
    if (!w) return;
    const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const address = [property.address?.street, [property.address?.zip, property.address?.city].filter(Boolean).join(' ')]
      .filter(Boolean)
      .join(', ');
    const buildingName = (id: string) => buildings.find((b) => b.id === id)?.name ?? '';
    const assetName = (id: string) => assets.find((a) => a.id === id)?.name ?? '';

    const tasks = maintenances
      .filter((m) => m.propertyId === property.id)
      .sort((a, b) => a.title.localeCompare(b.title, 'de'))
      .sort((a, b) => (a.dutyCategory ?? '').localeCompare(b.dutyCategory ?? '', 'de'));

    let rows = '';
    if (tasks.length) {
      const groups = new Map<string, typeof tasks>();
      tasks.forEach((m) => {
        const key = m.dutyCategory || '';
        groups.set(key, [...(groups.get(key) ?? []), m]);
      });
      let pos = 0;
      groups.forEach((groupTasks, category) => {
        if (category) {
          rows += `<tr class="grp"><td colspan="6">${esc(category)}</td></tr>`;
        }
        groupTasks.forEach((m) => {
          pos += 1;
          const f = FREQUENCY[m.interval] ?? { week: '', month: '', year: '' };
          const area = [buildingName(m.buildingId), assetName(m.assetId)].filter(Boolean).join(' · ');
          rows += `<tr><td class="num">${pos}</td><td>${esc(m.title)}</td><td>${esc(area)}</td><td class="mark">${f.week}</td><td class="mark">${f.month}</td><td class="mark">${f.year}</td></tr>`;
        });
      });
    } else {
      rows = `<tr><td colspan="6" class="muted">${esc(t('dutyRoster.empty'))}</td></tr>`;
    }

    w.document.write(`<html><head><title>${esc(t('dutyRoster.title'))} – ${esc(property.name)}</title><style>
      @page{margin:18mm}
      body{font-family:system-ui,sans-serif;color:#111;max-width:170mm;margin:auto}
      .head{display:flex;align-items:center;gap:6mm;border-bottom:3px solid #1b7a4a;padding-bottom:5mm}
      .head img{max-width:45mm;max-height:16mm;object-fit:contain}
      h1{font-size:22pt;margin:0}
      .sub{margin:2px 0 0;color:#444;font-size:10pt}
      h2{font-size:11pt;text-transform:uppercase;letter-spacing:.06em;color:#333;margin:7mm 0 3mm}
      table{width:100%;border-collapse:collapse}
      th{background:#f0f4f1;border:1px solid #ccc;padding:2.5mm;font-size:9.5pt;text-align:left}
      td{border:1px solid #ccc;padding:2.5mm;font-size:10pt;vertical-align:top}
      td.num{width:7mm;text-align:right;color:#555}
      td.mark{width:11mm;text-align:center;font-weight:700}
      .grp td{background:#eef2f0;font-weight:700;font-size:9.5pt;text-transform:uppercase;letter-spacing:.04em}
      .muted{color:#777}
      .foot{margin-top:8mm;font-size:9pt;color:#777;display:flex;justify-content:space-between}
      </style></head><body>
      <div class="head">
        <img src="${logoOf(settings.companyLogo)}" alt="" />
        <div><h1>${esc(t('dutyRoster.title'))}</h1>
        <p class="sub"><strong>${esc(property.name)}</strong>${address ? ` · ${esc(address)}` : ''}</p></div>
      </div>
      <h2>${esc(t('dutyRoster.services'))}</h2>
      <table><thead><tr>
        <th></th><th>${esc(t('dutyRoster.task'))}</th><th>${esc(t('dutyRoster.area'))}</th>
        <th>${esc(t('dutyRoster.week'))}</th><th>${esc(t('dutyRoster.month'))}</th><th>${esc(t('dutyRoster.year'))}</th>
      </tr></thead><tbody>${rows}</tbody></table>
      <div class="foot"><span>${esc(settings.companyName)}</span><span>${esc(t('emergency.printed'))} ${new Date().toLocaleDateString('de-CH')}</span></div>
      </body></html>`);
    w.document.close();
    w.focus();
    w.print();
  };

  return (
    <Button variant="outline" size="sm" onClick={print} data-testid="duty-roster">
      <ClipboardList className="size-4" aria-hidden />
      {t('dutyRoster.print')}
    </Button>
  );
}
