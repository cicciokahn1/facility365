/**
 * Pflichtenheft-Tabelle als HTML – geteilt zwischen dem Druck-Knopf bei der
 * Liegenschaft und der Offerten-Beilage. Gibt nur die <table>-Zeilen zurueck.
 */
import { Building, Maintenance, MaintenanceInterval, Asset } from '@/lib/types';

const FREQUENCY: Record<MaintenanceInterval, { week: string; month: string; year: string }> = {
  monthly: { week: '', month: '1×', year: '' },
  quarterly: { week: '', month: '', year: '4×' },
  semiannual: { week: '', month: '', year: '2×' },
  annual: { week: '', month: '', year: '1×' },
  biennial: { week: '', month: '', year: '0.5×' },
};

export const escHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export interface DutyRosterParts {
  rows: string;
  head: string;
}

/** Tabelleninhalt des Pflichtenhefts, nach Bereichsgruppe gruppiert. */
export function dutyRosterRows(
  tasks: Maintenance[],
  buildings: Building[],
  assets: Asset[],
  emptyLabel: string,
): string {
  const buildingName = (id: string) => buildings.find((b) => b.id === id)?.name ?? '';
  const assetName = (id: string) => assets.find((a) => a.id === id)?.name ?? '';
  const sorted = [...tasks].sort(
    (a, b) =>
      (a.dutyCategory ?? '').localeCompare(b.dutyCategory ?? '', 'de') ||
      a.title.localeCompare(b.title, 'de'),
  );
  if (!sorted.length) {
    return `<tr><td colspan="6" class="muted">${escHtml(emptyLabel)}</td></tr>`;
  }
  const groups = new Map<string, Maintenance[]>();
  sorted.forEach((m) => {
    const key = m.dutyCategory || '';
    groups.set(key, [...(groups.get(key) ?? []), m]);
  });
  let rows = '';
  let pos = 0;
  groups.forEach((groupTasks, category) => {
    if (category) {
      rows += `<tr class="grp"><td colspan="6">${escHtml(category)}</td></tr>`;
    }
    groupTasks.forEach((m) => {
      pos += 1;
      const f = FREQUENCY[m.interval] ?? { week: '', month: '', year: '' };
      const area = [buildingName(m.buildingId), assetName(m.assetId)].filter(Boolean).join(' · ');
      rows += `<tr><td class="num">${pos}</td><td>${escHtml(m.title)}</td><td>${escHtml(area)}</td><td class="mark">${f.week}</td><td class="mark">${f.month}</td><td class="mark">${f.year}</td></tr>`;
    });
  });
  return rows;
}
