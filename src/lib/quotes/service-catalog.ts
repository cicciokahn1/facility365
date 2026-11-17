/**
 * Standardleistungen fuer den Offerten-Assistenten.
 *
 * Jede Position bringt Beschreibung, Einheit und Richtpreis mit, damit eine
 * Offerte per Kästchen statt per Hand entsteht. Preise bleiben im Dialog
 * anpassbar und danach im Positions-Editor frei aenderbar.
 */
import { LineItem } from '@/lib/types';
import type { TranslationKey } from '@/lib/i18n/dictionary';

export interface ServicePreset {
  id: string;
  labelKey: TranslationKey;
  unit: string;
  unitPrice: number;
}

export const SERVICE_PRESETS: ServicePreset[] = [
  { id: 'caretaker-biweekly', labelKey: 'svc.caretakerBiweekly', unit: 'Pausch', unitPrice: 450 },
  { id: 'caretaker-weekly', labelKey: 'svc.caretakerWeekly', unit: 'Pausch', unitPrice: 800 },
  { id: 'staircase-cleaning', labelKey: 'svc.staircaseCleaning', unit: 'Pausch', unitPrice: 380 },
  { id: 'common-cleaning', labelKey: 'svc.commonCleaning', unit: 'Pausch', unitPrice: 250 },
  { id: 'garden', labelKey: 'svc.garden', unit: 'Pausch', unitPrice: 350 },
  { id: 'winter-service', labelKey: 'svc.winterService', unit: 'Regie', unitPrice: 0 },
  { id: 'lift-maintenance', labelKey: 'svc.liftMaintenance', unit: 'Pausch', unitPrice: 180 },
  { id: 'heating-maintenance', labelKey: 'svc.heatingMaintenance', unit: 'Pausch', unitPrice: 220 },
  { id: 'playground-check', labelKey: 'svc.playgroundCheck', unit: 'Pausch', unitPrice: 150 },
  { id: 'deep-cleaning', labelKey: 'svc.deepCleaning', unit: 'Pausch', unitPrice: 590 },
];

export const lineItemOf = (
  preset: ServicePreset,
  position: number,
  vatRate: number,
  description: string,
  unitPrice?: number,
): LineItem => ({
  id: `svc-${preset.id}`,
  position,
  description,
  quantity: 1,
  unit: preset.unit,
  unitPrice: unitPrice ?? preset.unitPrice,
  vatRate,
});
