'use client';

/**
 * Erledigt-Meldung an Mieter.
 *
 * Hat die meldende Person eine E-Mail-Adresse hinterlegt und ist Microsoft 365
 * verbunden, geht beim Abschluss eines Schadens automatisch eine kurze
 * Bestaetigung aus dem eigenen Postfach. Ohne Verbindung oder ohne Adresse
 * passiert nichts - der Abschluss selbst laeuft immer.
 */
import { GraphConfig, readSession } from '@/lib/integrations/microsoft/auth';
import { sendMail } from '@/lib/integrations/microsoft/graph';
import { AppSettings, Damage, Property } from '@/lib/types';
import { formatDate } from '@/lib/utils/format';

const MAIL_ADDRESS = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;

/** Erste E-Mail-Adresse im Kontaktfeld; leer, wenn keine erfasst ist. */
export const reporterMailOf = (contact: string): string =>
  MAIL_ADDRESS.exec(contact)?.[0] ?? '';

export const notifyTenantDone = async (
  damage: Damage,
  property: Property | undefined,
  settings: AppSettings,
): Promise<boolean> => {
  const to = reporterMailOf(damage.reporterContact ?? '');
  if (!to) return false;
  const config: GraphConfig = {
    tenantId: settings.microsoftTenantId ?? '',
    clientId: settings.microsoftClientId ?? '',
  };
  if (!config.tenantId.trim() || !config.clientId.trim()) return false;
  if (!readSession()) return false;

  const propertyName = property?.name ?? '';
  const date = formatDate(damage.fixedAt || new Date().toISOString().slice(0, 10), settings.language);
  const company = settings.companyName || 'Facility365';
  const subject = `Ihre Meldung ${damage.number} wurde erledigt`;
  const text = [
    'Guten Tag',
    '',
    `Ihre Meldung «${damage.title}»${propertyName ? ` (${propertyName})` : ''} wurde am ${date} erledigt.`,
    '',
    'Bei Fragen oder falls doch noch etwas offen ist, melden Sie sich bitte bei uns.',
    '',
    'Freundliche Grüsse',
    company,
  ].join('\n');
  try {
    await sendMail(config, to, subject, text);
    return true;
  } catch {
    return false;
  }
};
