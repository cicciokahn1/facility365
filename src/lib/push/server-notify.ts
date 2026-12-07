/**
 * Serverseitiger Push-Versand an alle Benutzer eines Mandanten.
 *
 * Wird von Server-Routen (z. B. der oeffentlichen Mieter-Meldung)
 * aufgerufen. Respektiert die Mitteilungs-Einstellungen jedes Benutzers:
 * wer Mitteilungen oder die Ereignisart abgeschaltet hat, wird ausgelassen.
 */
import webpush from 'web-push';
import { createClient } from '@supabase/supabase-js';

const VAPID_PUBLIC =
  'BMFOcMBnET9KD0-_-Kl3E2OwkUc0EzvHdpQ-t7C1Mv9L_tBWtxuKv79znoqFImTUwJ_wFif-Qq4aKeoNiCuAUmA';

const adminClient = () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? '';
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
};

interface NotifyInput {
  title: string;
  body: string;
  href: string;
  /** Ereignisart fuer die Einstellungen des Benutzers, z. B. "damageReport". */
  event: string;
  tag?: string;
}

/** Liefert die Benutzer-IDs aller Mitgliedschaften des Mandanten. */
const memberIds = async (
  admin: NonNullable<ReturnType<typeof adminClient>>,
  tenantId: string,
): Promise<string[]> => {
  const { data } = await admin
    .from('memberships')
    .select('user_id')
    .eq('tenant_id', tenantId);
  return [...new Set((data ?? []).map((row) => String(row.user_id)))];
};

/** Prueft die Mitteilungs-Einstellungen eines Benutzers. */
const allows = async (
  admin: NonNullable<ReturnType<typeof adminClient>>,
  userId: string,
  event: string,
): Promise<boolean> => {
  const { data: settings } = await admin
    .from('settings')
    .select('data')
    .eq('user_id', userId)
    .maybeSingle();
  const settingsData = settings?.data;
  if (!settingsData || typeof settingsData !== 'object') return true;
  if (
    'notificationsEnabled' in settingsData &&
    (settingsData as Record<string, unknown>).notificationsEnabled === false
  ) {
    return false;
  }
  const events = (settingsData as Record<string, unknown>).notificationEvents;
  if (events && typeof events === 'object' && (events as Record<string, unknown>)[event] === false) {
    return false;
  }
  return true;
};

/**
 * Sendet eine Mitteilung an alle Benutzer des Mandanten, die sie nicht
 * abgeschaltet haben. Fehler einzelner Empfaenger stoppen den Rest nicht.
 */
export const notifyTenant = async (tenantId: string, input: NotifyInput): Promise<number> => {
  const admin = adminClient();
  const privateKey = process.env.FACILITY365_VAPID_PRIVATE_KEY ?? '';
  if (!admin || !privateKey || !tenantId) return 0;

  webpush.setVapidDetails(
    process.env.FACILITY365_VAPID_SUBJECT ?? 'mailto:francesco.macedonio@hotmail.ch',
    VAPID_PUBLIC,
    privateKey,
  );

  const userIds = await memberIds(admin, tenantId);
  let sent = 0;
  for (const userId of userIds) {
    if (!(await allows(admin, userId, input.event))) continue;
    const { data: subscriptions } = await admin
      .from('push_subscriptions')
      .select('id, endpoint, p256dh, auth')
      .eq('user_id', userId);
    for (const subscription of subscriptions ?? []) {
      try {
        await webpush.sendNotification(
          {
            endpoint: subscription.endpoint,
            keys: { p256dh: subscription.p256dh, auth: subscription.auth },
          },
          JSON.stringify({
            title: input.title,
            body: input.body,
            href: input.href,
            tag: input.tag ?? input.href,
          }),
        );
        sent += 1;
      } catch (sendError) {
        const statusCode =
          typeof sendError === 'object' &&
          sendError !== null &&
          'statusCode' in sendError &&
          typeof sendError.statusCode === 'number'
            ? sendError.statusCode
            : 0;
        if (statusCode === 404 || statusCode === 410) {
          await admin.from('push_subscriptions').delete().eq('id', subscription.id);
        }
      }
    }
  }
  return sent;
};
