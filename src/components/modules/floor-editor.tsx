'use client';

/** Stockwerke eines Gebaeudes; sortiert von oben nach unten. */
import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';

import { EmptyState } from '@/components/common/empty-state';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useT } from '@/lib/i18n/provider';
import { BuildingFloor } from '@/lib/types';
import { newId } from '@/lib/utils/id';

export function FloorEditor({
  floors,
  onChange,
}: {
  floors: BuildingFloor[];
  onChange: (floors: BuildingFloor[]) => void;
}) {
  const t = useT();
  const [draft, setDraft] = useState({
    name: '',
    level: '0',
    area: '',
    grossArea: '',
    netArea: '',
    usableArea: '',
    trafficArea: '',
    functionalArea: '',
    secondaryArea: '',
    energyReferenceArea: '',
  });
  const sorted = [...floors].sort((a, b) => b.level - a.level);

  const add = () => {
    const name = draft.name.trim();
    if (!name) return;
    onChange([
      ...floors,
      {
        id: newId('floor'),
        name,
        level: Number(draft.level) || 0,
        area: draft.area ? Number(draft.area.replace(',', '.')) : undefined,
        grossArea: draft.grossArea ? Number(draft.grossArea.replace(',', '.')) : undefined,
        netArea: draft.netArea ? Number(draft.netArea.replace(',', '.')) : undefined,
        usableArea: draft.usableArea ? Number(draft.usableArea.replace(',', '.')) : undefined,
        trafficArea: draft.trafficArea ? Number(draft.trafficArea.replace(',', '.')) : undefined,
        functionalArea: draft.functionalArea
          ? Number(draft.functionalArea.replace(',', '.'))
          : undefined,
        secondaryArea: draft.secondaryArea
          ? Number(draft.secondaryArea.replace(',', '.'))
          : undefined,
        energyReferenceArea: draft.energyReferenceArea
          ? Number(draft.energyReferenceArea.replace(',', '.'))
          : undefined,
        note: '',
      },
    ]);
    setDraft({
      name: '',
      level: '0',
      area: '',
      grossArea: '',
      netArea: '',
      usableArea: '',
      trafficArea: '',
      functionalArea: '',
      secondaryArea: '',
      energyReferenceArea: '',
    });
  };

  return (
    <section className="flex flex-col gap-3" data-testid="floor-editor">
      {sorted.length === 0 ? (
        <EmptyState titleKey="floor.empty" />
      ) : (
        <ul className="divide-y rounded-xl border bg-card">
          {sorted.map((floor) => (
            <li key={floor.id} className="flex items-center gap-3 p-3" data-testid="floor-item">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-xs font-semibold text-accent-foreground">
                {floor.level}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{floor.name}</span>
                {typeof floor.area === 'number' ? (
                  <span className="block text-xs text-muted-foreground">
                    {floor.area} m²
                    {typeof floor.netArea === 'number' ? ` · NF ${floor.netArea} m²` : ''}
                    {typeof floor.usableArea === 'number' ? ` · HNF ${floor.usableArea} m²` : ''}
                    {typeof floor.trafficArea === 'number' ? ` · VF ${floor.trafficArea} m²` : ''}
                    {typeof floor.functionalArea === 'number'
                      ? ` · FF ${floor.functionalArea} m²`
                      : ''}
                    {typeof floor.secondaryArea === 'number'
                      ? ` · KF ${floor.secondaryArea} m²`
                      : ''}
                    {typeof floor.energyReferenceArea === 'number'
                      ? ` · EBF ${floor.energyReferenceArea} m²`
                      : ''}
                  </span>
                ) : null}
              </span>
              <Button
                size="icon"
                variant="ghost"
                aria-label={t('action.delete')}
                onClick={() => onChange(floors.filter((entry) => entry.id !== floor.id))}
              >
                <Trash2 className="size-4 text-destructive" />
              </Button>
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          placeholder={t('floor.namePlaceholder')}
          value={draft.name}
          onChange={(event) => setDraft({ ...draft, name: event.target.value })}
          onKeyDown={(event) => {
            if (event.key === 'Enter') add();
          }}
          className="h-12 text-base"
          data-testid="floor-name"
        />
        <Input
          type="number"
          placeholder={t('floor.level')}
          value={draft.level}
          onChange={(event) => setDraft({ ...draft, level: event.target.value })}
          className="h-12 text-base sm:w-28"
          data-testid="floor-level"
        />
        <Button onClick={add} className="h-12" data-testid="floor-add">
          <Plus className="size-4" aria-hidden />
          {t('action.add')}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">{t('floor.quickHint')}</p>
    </section>
  );
}
