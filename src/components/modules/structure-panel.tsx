'use client';

/** Einheitliche Gebaeudestruktur: Stockwerke mit ihren Raeumen in einer
    Ansicht. Raeume werden direkt beim Stockwerk eingetippt - so ist immer
    sichtbar, was zusammengehoert. */
import { useState } from 'react';
import Link from 'next/link';
import { Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

import { EmptyState } from '@/components/common/empty-state';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useT } from '@/lib/i18n/provider';
import { useCollection } from '@/lib/data/store';
import { newId } from '@/lib/utils/id';
import { Building, BuildingFloor, Room } from '@/lib/types';

function RoomRow({
  room,
  floors,
  onAssign,
}: {
  room: Room;
  floors: BuildingFloor[];
  onAssign?: (floorId: string) => void;
}) {
  const t = useT();
  return (
    <li className="flex items-center gap-2 py-1.5 pl-9 pr-1 text-sm" data-testid={`structure-room-${room.id}`}>
      <Link href={`/rooms/${room.id}`} className="min-w-0 flex-1 truncate hover:underline">
        {room.name}
      </Link>
      {onAssign ? (
        <Select
          value={room.floorId || 'none'}
          onValueChange={(value) => onAssign(value === 'none' ? '' : value)}
        >
          <SelectTrigger className="h-8 w-40" data-testid={`room-floor-assign-${room.id}`}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">{t('building.roomNoFloor')}</SelectItem>
            {floors.map((floor) => (
              <SelectItem key={floor.id} value={floor.id}>
                {floor.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : null}
    </li>
  );
}

function FloorRoomsInput({ floorId, buildingId }: { floorId: string; buildingId: string }) {
  const t = useT();
  const { create } = useCollection('rooms');
  const [name, setName] = useState('');

  const add = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    create({
      name: trimmed,
      roomNumber: '',
      buildingId,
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
    <div className="flex gap-2 pl-9 pr-1 pb-1" data-testid={`room-inline-add-${floorId}`}>
      <Input
        value={name}
        onChange={(event) => setName(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') add();
        }}
        placeholder={t('building.roomNamePlaceholder')}
        className="h-9 text-sm"
        data-testid="room-inline-name"
      />
      <Button size="sm" variant="outline" onClick={add} disabled={!name.trim()} className="h-9" data-testid="room-inline-submit">
        <Plus className="size-4" aria-hidden />
        {t('action.add')}
      </Button>
    </div>
  );
}

export function StructurePanel({
  building,
  onChange,
}: {
  building: Building;
  onChange: (values: Partial<Building>) => void;
}) {
  const t = useT();
  const { items: rooms, update } = useCollection('rooms');
  const [draft, setDraft] = useState({ name: '', level: '0' });

  const own = rooms.filter((room) => room.buildingId === building.id);
  const floors = [...building.floors].sort((a, b) => b.level - a.level);
  const roomsOf = (floorId: string) => own.filter((room) => room.floorId === floorId);
  const unassigned = own.filter((room) => !room.floorId || !building.floors.some((floor) => floor.id === room.floorId));

  const addFloor = () => {
    const name = draft.name.trim();
    if (!name) return;
    onChange({
      floors: [
        ...building.floors,
        { id: newId('floor'), name, level: Number(draft.level) || 0, note: '' },
      ],
    });
    setDraft({ name: '', level: '0' });
  };

  const removeFloor = (floor: BuildingFloor) => {
    if (roomsOf(floor.id).length > 0) {
      toast.error(t('building.floorDeleteOnlyEmpty'));
      return;
    }
    onChange({ floors: building.floors.filter((entry) => entry.id !== floor.id) });
  };

  return (
    <section className="flex flex-col gap-4" data-testid="structure-panel">
      <p className="text-xs text-muted-foreground">{t('building.structureHint')}</p>

      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          placeholder={t('floor.namePlaceholder')}
          value={draft.name}
          onChange={(event) => setDraft({ ...draft, name: event.target.value })}
          onKeyDown={(event) => {
            if (event.key === 'Enter') addFloor();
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
        <Button onClick={addFloor} className="h-12" data-testid="floor-add">
          <Plus className="size-4" aria-hidden />
          {t('action.add')}
        </Button>
      </div>

      {floors.length === 0 && unassigned.length === 0 ? (
        <EmptyState titleKey="floor.empty" />
      ) : (
        <div className="flex flex-col gap-3">
          {floors.map((floor) => {
            const floorRooms = roomsOf(floor.id);
            return (
              <div key={floor.id} className="rounded-xl border bg-card" data-testid={`structure-floor-${floor.id}`}>
                <div className="flex items-center gap-3 border-b p-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-xs font-semibold text-accent-foreground">
                    {floor.level}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{floor.name}</span>
                    <span className="block text-xs text-muted-foreground">
                      {floorRooms.length} {t('module.rooms')}
                    </span>
                  </span>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={t('action.delete')}
                    onClick={() => removeFloor(floor)}
                    data-testid={`floor-delete-${floor.id}`}
                  >
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                </div>
                <ul className="divide-y">
                  {floorRooms.map((room) => (
                    <RoomRow key={room.id} room={room} floors={floors} />
                  ))}
                </ul>
                <FloorRoomsInput floorId={floor.id} buildingId={building.id} />
              </div>
            );
          })}

          {unassigned.length > 0 ? (
            <div className="rounded-xl border border-dashed bg-card" data-testid="structure-unassigned">
              <div className="border-b p-3">
                <span className="text-sm font-semibold">{t('building.unassignedRooms')}</span>
              </div>
              <ul className="divide-y">
                {unassigned.map((room) => (
                  <RoomRow
                    key={room.id}
                    room={room}
                    floors={floors}
                    onAssign={(floorId) => update(room.id, { floorId })}
                  />
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      )}
    </section>
  );
}
