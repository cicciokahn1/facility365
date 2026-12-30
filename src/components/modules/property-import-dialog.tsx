'use client';

/**
 * Einlesen aus Excel/CSV fuer die Migration bestehender Kunden.
 *
 * Viele Verwaltungen fuehren ihre Liegenschaften, Raeume und Anlagen in einer
 * Excel-Liste. Diese Liste wird als CSV gespeichert (Excel: «Speichern unter
 * → CSV») und hier hochgeladen. Die App baut die Struktur selbst auf:
 * fehlende Liegenschaften, Gebaeude und Raeume werden angelegt, vorhandene
 * wiederverwendet - nichts entsteht doppelt.
 *
 * Format (Semikolon wie beim Schweizer Excel oder Komma):
 *   Liegenschaft;Gebaeude;Raum;Anlage;Kategorie
 * Leere Spalten sind erlaubt; eine Kopfzeile wird erkannt und uebersprungen.
 */
import { useRef, useState } from 'react';
import { FileUp } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useAccess } from '@/lib/auth/scope';
import { useCollection } from '@/lib/data/store';
import { useSettings } from '@/lib/settings/provider';
import { useT } from '@/lib/i18n/provider';
import { ASSET_CATEGORY_OPTIONS } from '@/lib/schema';

interface Row {
  property: string;
  building: string;
  room: string;
  asset: string;
  category: string;
}

/** Zerlegt eine CSV-Zeile; Semikolon oder Komma, Anfuehrungszeichen bleiben einfach. */
const splitLine = (line: string): string[] => {
  const separator = line.includes(';') ? ';' : ',';
  return line.split(separator).map((cell) => cell.trim().replace(/^"|"$/g, ''));
};

const parseCsv = (text: string): Row[] => {
  const lines = text.split(/\r?\n/).filter((line) => line.trim() !== '');
  if (lines.length === 0) return [];
  /** Kopfzeile erkennen: erste Zeile enthaelt «Liegenschaft» o. ae. */
  const first = splitLine(lines[0]).join(' ').toLowerCase();
  const dataLines =
    first.includes('liegenschaft') || first.includes('anlage') || first.includes('gebäude') || first.includes('gebaeude')
      ? lines.slice(1)
      : lines;
  return dataLines.map((line) => {
    const cells = splitLine(line);
    return {
      property: cells[0] ?? '',
      building: cells[1] ?? '',
      room: cells[2] ?? '',
      asset: cells[3] ?? '',
      category: cells[4] ?? '',
    };
  });
};

const EXAMPLE = 'Liegenschaft;Gebäude;Raum;Anlage;Kategorie\nWohnüberbauung Sonnenmatt;Haus A;Technikraum;Wärmepumpe;heating';

export function PropertyImportDialog() {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const access = useAccess();
  const { settings } = useSettings();
  const properties = useCollection('properties');
  const buildings = useCollection('buildings');
  const rooms = useCollection('rooms');
  const assets = useCollection('assets');

  if (!access.canWrite('properties')) return null;

  const runImport = async (file: File) => {
    setBusy(true);
    try {
      const text = await file.text();
      const rows = parseCsv(text).filter((row) => row.property || row.asset);
      if (rows.length === 0) {
        toast.error('Keine Zeilen gefunden – bitte Format prüfen (Liegenschaft;Gebäude;Raum;Anlage).');
        return;
      }
      const actor = settings.profileName || settings.companyName || 'System';
      const categories = new Set(ASSET_CATEGORY_OPTIONS.map((option) => option.value));

      /** Vorhandene Struktur wiederverwenden; Nachschlagen per Name. */
      const propertyByName = new Map(
        properties.items.filter((item) => item.name).map((item) => [item.name.toLowerCase(), item.id]),
      );
      const buildingByKey = new Map(
        buildings.items.filter((item) => item.name).map((item) => [`${item.propertyId}|${item.name.toLowerCase()}`, item.id]),
      );
      const roomByKey = new Map(
        rooms.items.filter((item) => item.name).map((item) => [`${item.buildingId}|${item.name.toLowerCase()}`, item.id]),
      );

      let createdAssets = 0;
      let createdProperties = 0;
      let createdBuildings = 0;
      let createdRooms = 0;

      rows.forEach((row) => {
        let propertyId = row.property ? propertyByName.get(row.property.toLowerCase()) ?? '' : '';
        if (row.property && !propertyId) {
          const created = properties.create({ name: row.property, status: 'active' }, actor);
          propertyId = created.id;
          propertyByName.set(row.property.toLowerCase(), propertyId);
          createdProperties += 1;
        }

        const buildingKey = `${propertyId}|${row.building.toLowerCase()}`;
        let buildingId = row.building ? buildingByKey.get(buildingKey) ?? '' : '';
        if (row.building && !buildingId) {
          const created = buildings.create({ name: row.building, propertyId, status: 'active' }, actor);
          buildingId = created.id;
          buildingByKey.set(buildingKey, buildingId);
          createdBuildings += 1;
        }

        const roomKey = `${buildingId}|${row.room.toLowerCase()}`;
        let roomId = row.room ? roomByKey.get(roomKey) ?? '' : '';
        if (row.room && !roomId) {
          const created = rooms.create({ name: row.room, buildingId, status: 'active' }, actor);
          roomId = created.id;
          roomByKey.set(roomKey, roomId);
          createdRooms += 1;
        }

        if (row.asset) {
          assets.create({
            name: row.asset,
            category: categories.has(row.category) ? row.category : 'other',
            propertyId,
            buildingId,
            roomId,
            location: row.room,
            status: 'active',
          }, actor);
          createdAssets += 1;
        }
      });

      toast.success(
        `Eingelesen: ${createdAssets} Anlagen, ${createdProperties} Liegenschaften, ${createdBuildings} Gebäude, ${createdRooms} Räume.`,
      );
      setOpen(false);
    } catch {
      toast.error('Die Datei konnte nicht gelesen werden.');
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)} data-testid="open-csv-import">
        <FileUp className="size-4" aria-hidden />
        Aus Excel einlesen
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="w-[calc(100vw-1.5rem)] max-w-lg">
          <DialogHeader>
            <DialogTitle>Aus Excel einlesen</DialogTitle>
            <DialogDescription>
              Bestehende Liste des Kunden hochladen – die App baut Liegenschaften, Gebäude, Räume
              und Anlagen daraus auf. In Excel: «Speichern unter → CSV».
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-3">
            <p className="text-sm font-medium">{t('propertyImport.formatHint')}</p>
            <pre className="overflow-x-auto rounded-lg border bg-muted p-3 text-xs">{EXAMPLE}</pre>
            <p className="text-xs text-muted-foreground">
              Spalten: Liegenschaft · Gebäude · Raum · Anlage · Kategorie (Kategorie darf leer bleiben).
              Was schon existiert, wird wiederverwendet – nichts entsteht doppelt.
            </p>
            <input
              ref={fileRef}
              type="file"
              accept=".csv,text/csv,text/plain"
              data-testid="csv-file-input"
              className="rounded-lg border p-2 text-sm"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void runImport(file);
              }}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)} disabled={busy}>
              Schliessen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
