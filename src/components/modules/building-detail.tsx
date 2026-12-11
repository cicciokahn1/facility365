'use client';

import { useRef, useState } from 'react';
import { Download, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { EntityDetail } from '@/components/module/entity-detail';
import { YearPlan } from '@/components/modules/year-plan';
import { RelatedList } from '@/components/module/related-list';
import { AreaOverview } from '@/components/modules/area-overview';
import { FloorEditor } from '@/components/modules/floor-editor';
import { PlanManager } from '@/components/modules/plan-manager';
import { useCollection, useCollectionItems } from '@/lib/data/store';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Plus } from 'lucide-react';
import { useT } from '@/lib/i18n/provider';
import { parseIfcStructure, exportBuildingIfc } from '@/lib/integrations/ifc';
import { newId } from '@/lib/utils/id';
import { Room } from '@/lib/types';

function IfcTools({ building, update }: { building: Parameters<typeof exportBuildingIfc>[0]; update: (values: Partial<typeof building>) => void }) {
  const t = useT();
  const input = useRef<HTMLInputElement>(null);
  const { items: rooms, create } = useCollection('rooms');
  const { items: assets } = useCollection('assets');
  const exportFile = () => {
    const text = exportBuildingIfc(building, building.floors, rooms, assets);
    const url = URL.createObjectURL(new Blob([text], { type: 'application/ifc' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${building.name || 'building'}.ifc`;
    anchor.click();
    URL.revokeObjectURL(url);
  };
  const importFile = async (file: File) => {
    const parsed = parseIfcStructure(await file.text());
    const knownFloors = new Map(building.floors.map((floor) => [floor.name.toLowerCase(), floor]));
    const floors = [...building.floors];
    let floorsAdded = 0;
    let roomsAdded = 0;
    parsed.storeys.forEach((storey, index) => {
      let floor = knownFloors.get(storey.name.toLowerCase());
      if (!floor) {
        floor = { id: newId('floor'), name: storey.name, level: storey.elevation ?? index, note: '' };
        floors.push(floor);
        knownFloors.set(storey.name.toLowerCase(), floor);
        floorsAdded += 1;
      }
      storey.spaces.forEach((space) => {
        if (rooms.some((room) => room.buildingId === building.id && room.floorId === floor?.id && room.name === space.name)) return;
        create({
          name: space.name,
          roomNumber: space.longName,
          buildingId: building.id,
          floorId: floor.id,
          type: '',
          status: 'active',
          description: '',
        } as Partial<Room>);
        roomsAdded += 1;
      });
    });
    update({ floors });
    toast.success(`${t('building.ifcImported')}: ${floorsAdded} ${t('floor.floors')}, ${roomsAdded} ${t('module.rooms')}`);
  };
  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" onClick={exportFile}><Download className="size-4" aria-hidden />{t('building.ifcExport')}</Button>
      <Button variant="outline" onClick={() => input.current?.click()}><Upload className="size-4" aria-hidden />{t('building.ifcImport')}</Button>
      <input ref={input} type="file" accept=".ifc" className="hidden" onChange={(event) => {
        const file = event.target.files?.[0];
        if (file) void importFile(file);
        event.target.value = '';
      }} />
    </div>
  );
}

/** Raeume direkt am Gebaeude erfassen: Name eintippen, Stockwerk waehlen,
    hinzufuegen - ohne Umweg ueber das Raummodul. */
function RoomQuickAdd({ building }: { building: { id: string; floors: { id: string; name: string; level: number }[] } }) {
  const t = useT();
  const { items: rooms, create, update } = useCollection('rooms');
  const [name, setName] = useState('');
  const [floorId, setFloorId] = useState('');
  const own = rooms.filter((room) => room.buildingId === building.id);
  const sortedFloors = [...building.floors].sort((a, b) => b.level - a.level);
  const floorName = (id: string) => building.floors.find((floor) => floor.id === id)?.name ?? '';

  const add = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    create({
      name: trimmed,
      roomNumber: '',
      buildingId: building.id,
      floorId,
      type: '',
      sia416AreaType: 'NF',
      din277AreaType: 'NUF',
      workplaceList: [],
      status: 'active',
      description: '',
      conditionStatus: 'good',
      renewalRequired: false,
      renewalCost: 0,
      plannedRenewalYear: '',
      renewalPriority: 'medium',
      responsible: '',
      conditionNote: '',
    } as Partial<Room>);
    setName('');
    toast.success(t('toast.saved'));
  };

  return (
    <div className="flex flex-col gap-4" data-testid="room-quick-add">
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          value={name}
          onChange={(event) => setName(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') add();
          }}
          placeholder={t('building.roomNamePlaceholder')}
          className="h-12 text-base"
          data-testid="room-quick-name"
        />
        <Select value={floorId} onValueChange={setFloorId}>
          <SelectTrigger className="h-12 sm:w-56" data-testid="room-quick-floor">
            <SelectValue placeholder={t('building.roomFloorPlaceholder')} />
          </SelectTrigger>
          <SelectContent>
            {sortedFloors.map((floor) => (
              <SelectItem key={floor.id} value={floor.id}>
                {floor.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button onClick={add} disabled={!name.trim()} className="h-12" data-testid="room-quick-submit">
          <Plus className="size-4" aria-hidden />
          {t('action.add')}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">{t('building.roomQuickHint')}</p>
      {sortedFloors.length === 0 ? (
        <p className="rounded-lg border border-dashed p-3 text-sm text-muted-foreground" data-testid="room-no-floors-hint">
          {t('building.roomNoFloorsHint')}
        </p>
      ) : null}
      {own.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t('list.empty')}</p>
      ) : (
        <ul className="divide-y rounded-xl border bg-card">
          {own.map((room) => (
            <li key={room.id} className="flex items-center gap-3 p-3 text-sm">
              <span className="font-mono text-xs text-muted-foreground">{room.number}</span>
              <span className="min-w-0 flex-1 truncate font-medium">{room.name}</span>
              {sortedFloors.length > 0 ? (
                <Select
                  value={room.floorId || 'none'}
                  onValueChange={(value) =>
                    update(room.id, { floorId: value === 'none' ? '' : value })
                  }
                >
                  <SelectTrigger className="h-9 w-44" data-testid={`room-floor-assign-${room.id}`}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">{t('building.roomNoFloor')}</SelectItem>
                    {sortedFloors.map((floor) => (
                      <SelectItem key={floor.id} value={floor.id}>
                        {floor.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function BuildingDetail({ id }: { id: string }) {
  const rooms = useCollectionItems('rooms');
  const assets = useCollectionItems('assets');

  /** Leere Verknuepfungslisten werden als Tab gar nicht erst angezeigt. */
  const hasLinked = (items: readonly { buildingId?: string }[], value: string) =>
    items.some((item) => item.buildingId === value);

  return (
    <EntityDetail
      collection="buildings"
      id={id}
      defaultTab="dossier"
      extraTabs={(building, update) => [
        {
          value: 'ifc',
          labelKey: 'building.ifc',
          content: <IfcTools building={building} update={update} />,
        },
        {
          value: 'floors',
          labelKey: 'tab.floors',
          content: <FloorEditor floors={building.floors} onChange={(floors) => update({ floors })} />,
        },
        {
          value: 'rooms',
          labelKey: 'module.rooms' as const,
          content: (
            <div className="flex flex-col gap-4">
              <RoomQuickAdd building={building} />
              <RelatedList collection="rooms" field="buildingId" value={building.id} />
            </div>
          ),
        },
        {
          value: 'areas',
          labelKey: 'tab.areas',
          content: <AreaOverview level="buildings" id={building.id} />,
        },
        {
          value: 'plans',
          labelKey: 'tab.plans',
          content: (
            <PlanManager
              plans={building.plans}
              floors={building.floors}
              onChange={(plans) => update({ plans })}
            />
          ),
        },
        ...(hasLinked(assets, building.id)
          ? [{
              value: 'assets',
              labelKey: 'module.assets' as const,
              content: <RelatedList collection="assets" field="buildingId" value={building.id} />,
            }]
          : []),
        {
          value: 'yearPlan',
          labelKey: 'tab.yearPlan',
          content: <YearPlan building={building} />,
        },
      ]}
    />
  );
}
