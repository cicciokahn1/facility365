'use client';

import { Printer } from 'lucide-react';

import { EntityDetail } from '@/components/module/entity-detail';
import { Button } from '@/components/ui/button';
import { useSettings } from '@/lib/settings/provider';
import { useT } from '@/lib/i18n/provider';
import { WASTE_TYPE_OPTIONS } from '@/lib/schema';
import type { WasteEntry } from '@/lib/types';

export function WasteDetail({ id }: { id: string }) {
  return (
    <EntityDetail
      collection="waste"
      id={id}
      extraTabs={(entry) => [
        {
          value: 'sign',
          labelKey: 'waste.sign',
          content: <WasteSignPanel entry={entry} />,
        },
      ]}
    />
  );
}

const WASTE_ICONS: Record<string, string> = {
  pet: '/waste/pet.svg',
  alu: '/waste/alu.svg',
  metal: '/waste/metal.svg',
  paper: '/waste/paper.svg',
  cardboard: '/waste/cardboard.svg',
  glass: '/waste/glass.svg',
  green: '/waste/green.svg',
  rubbish: '/waste/rubbish.svg',
  oil: '/waste/oil.svg',
  electronics: '/waste/electronics.svg',
  batteries: '/waste/batteries.svg',
  special: '/waste/special.svg',
};

function WasteSignPanel({ entry }: { entry: WasteEntry }) {
  const t = useT();
  const { settings } = useSettings();
  const typeOption = WASTE_TYPE_OPTIONS.find((option) => option.value === entry.wasteType);
  const typeLabel = typeOption ? t(typeOption.labelKey) : entry.wasteType || entry.title;
  const icon = WASTE_ICONS[entry.wasteType] ?? '/waste/rubbish.svg';

  const printSign = (size: 'A4' | 'A3') => {
    const win = window.open('', '_blank');
    if (!win) return;
    win.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${typeLabel}</title>
<style>
  @page { size: ${size} portrait; margin: 0; }
  * { margin: 0; box-sizing: border-box; }
  body { font-family: Arial, Helvetica, sans-serif; }
  .sign { height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 4cm 3cm; border: 0.8cm solid #15803d; }
  .icon { height: ${size === 'A3' ? '12cm' : '7cm'}; width: auto; margin-bottom: 1.5cm; }
  .type { font-size: ${size === 'A3' ? '14cm' : '9cm'}; font-weight: 900; line-height: 1; text-transform: uppercase; }
  .sub { margin-top: 2cm; font-size: ${size === 'A3' ? '3cm' : '1.8cm'}; color: #333; }
  .loc { margin-top: 1cm; font-size: ${size === 'A3' ? '2.4cm' : '1.4cm'}; color: #555; }
  .foot { margin-top: auto; padding-top: 2cm; font-size: ${size === 'A3' ? '2cm' : '1.1cm'}; color: #777; }
</style></head><body><div class="sign">
  <img class="icon" src="${window.location.origin}${icon}" alt="" />
  <div class="type">${typeLabel}</div>
  <div class="sub">${t('waste.signOnly')}</div>
  ${[entry.location, entry.container].filter(Boolean).length ? `<div class="loc">${[entry.location, entry.container].filter(Boolean).join(' · ')}</div>` : ''}
  <div class="foot">${[settings.companyName, entry.title].filter(Boolean).join(' · ')}</div>
</div><script>window.onload = () => { window.print(); }<\/script></body></html>`);
    win.document.close();
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => printSign('A4')}>
          <Printer className="size-4" aria-hidden />
          {t('waste.printA4')}
        </Button>
        <Button variant="outline" onClick={() => printSign('A3')}>
          <Printer className="size-4" aria-hidden />
          {t('waste.printA3')}
        </Button>
      </div>
      <div className="mx-auto flex aspect-[210/297] w-full max-w-md flex-col items-center justify-center rounded-lg border-8 border-green-700 bg-white p-8 text-center text-black">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={icon} alt="" aria-hidden className="h-24 w-24 object-contain" />
        <span className="mt-4 text-5xl font-black uppercase tracking-tight">{typeLabel}</span>
        <span className="mt-6 text-lg text-neutral-700">{t('waste.signOnly')}</span>
        {[entry.location, entry.container].filter(Boolean).length > 0 && (
          <span className="mt-3 text-sm text-neutral-500">
            {[entry.location, entry.container].filter(Boolean).join(' · ')}
          </span>
        )}
      </div>
    </div>
  );
}
