/**
 * Datenzugriff gegen Supabase.
 *
 * Jede Zeile gehoert einem Mandanten (Organisation), nicht nur einem Konto.
 * Gelesen und geschrieben wird ausschliesslich mit dem Sitzungsschluessel,
 * sodass die Regeln der Datenbank (Row Level Security) greifen: fremde
 * Mandanten sind unsichtbar, und eine Zeile laesst sich keinem fremden
 * Mandanten zuschreiben.
 *
 * Geloescht wird nie hart: Datensaetze wandern in den Papierkorb
 * (`deleted_at`) und bleiben wiederherstellbar.
 */
import type { SupabaseClient } from '@supabase/supabase-js';

import { COLLECTIONS } from '@/lib/data/collections';
import { NUMBER_PAD, NUMBER_PREFIX } from '@/lib/data/factories';
import { Repository } from '@/lib/data/repository';
import { nextNumber } from '@/lib/utils/id';
import { supabase } from '@/lib/supabase/client';
import {
  AppSettings,
  BaseEntity,
  CollectionKey,
  EntityOf,
  ModuleConfig,
} from '@/lib/types';

interface Row {
  id: string;
  number: string;
  deleted_at: string | null;
  data: Record<string, unknown>;
}

const client = async (): Promise<SupabaseClient> => {
  const value = await supabase();
  if (!value) throw new Error('Supabase ist nicht konfiguriert');
  return value;
};

const currentUserId = async (): Promise<string> => {
  /** getSession liegt im Geraetespeicher und kostet - anders als getUser -
   *  keinen Netzwerkaufruf; bei jedem Schreiben spart das eine Wartezeit. */
  const { data, error } = await (await client()).auth.getSession();
  if (error || !data.session?.user) throw new Error('Keine Anmeldung');
  return data.session.user.id;
};

/** Der Mandant wechselt nie innerhalb einer Anmeldung; er wird einmal je
 *  Konto gemerkt statt bei jedem Schreiben erneut abgefragt. */
const tenantCache = new Map<string, string>();

/** Mandant der Anmeldung; die Datenbank entscheidet, nicht die Oberflaeche. */
export const currentTenantId = async (): Promise<string> => {
  const userId = await currentUserId();
  const cached = tenantCache.get(userId);
  if (cached) return cached;
  const { data, error } = await (await client()).rpc('current_tenant');
  if (error) throw new Error(error.message);
  const tenant = typeof data === 'string' ? data : '';
  if (!tenant) throw new Error('Keine Organisation zugeordnet');
  tenantCache.set(userId, tenant);
  return tenant;
};

const tenantSettingsMissing = (error: { code?: string; message?: string }): boolean =>
  error.code === '42P01' || error.message?.includes('tenant_settings') === true;

/** Die Datenbank benennt diese Tabellen im snake_case-Stil. */
const TABLE_NAMES: Partial<Record<CollectionKey, string>> = {
  privateNotes: 'private_notes',
  privateFiles: 'private_files',
  outdoorAreas: 'outdoorareas',
};

const tableOf = (collection: CollectionKey): string => TABLE_NAMES[collection] ?? collection;

/** Fehler der Datenbank weiterreichen, ohne den Fehlercode zu verlieren -
 *  die Warteschlange braucht ihn, um Schluesselkonflikte selbst zu loesen. */
const asError = (error: { code?: string; message: string }): Error => {
  const wrapped = new Error(error.message) as Error & { code?: string };
  if (error.code) wrapped.code = error.code;
  return wrapped;
};

const rowOf = <K extends CollectionKey>(item: EntityOf<K>, userId: string, tenantId: string) => ({
  id: item.id,
  user_id: userId,
  tenant_id: tenantId,
  number: item.number,
  deleted_at: (item as BaseEntity).deletedAt ?? null,
  data: item as unknown as Record<string, unknown>,
});

export const supabaseRepository: Repository = {
  async read<K extends CollectionKey>(collection: K): Promise<EntityOf<K>[]> {
    const query = (await client())
      .from(tableOf(collection))
      .select('id, number, data, deleted_at');
    const { data, error } =
      collection === 'activities'
        ? await query.order('created_at', { ascending: false }).limit(1500)
        : await query.order('created_at', { ascending: true });
    if (error) throw new Error(error.message);
    /** Der Papierkorb steht in der Spalte; die Oberflaeche liest ihn am Datensatz. */
    const rows = data as Row[];
    if (collection === 'activities') rows.reverse();
    return rows.map(
      (row) =>
        ({
          ...row.data,
          deletedAt: row.deleted_at ?? undefined,
        }) as unknown as EntityOf<K>,
    );
  },

  async save<K extends CollectionKey>(collection: K, item: EntityOf<K>): Promise<void> {
    const [userId, tenantId] = await Promise.all([currentUserId(), currentTenantId()]);
    /** activities ist ein append-only Protokoll (nur insert-Rechte): ein Upsert
     *  wuerde ein Update-Recht verlangen, das es bewusst nicht gibt. */
    if (collection === 'activities') {
      const { error } = await (await client())
        .from(tableOf(collection))
        .insert(rowOf(item, userId, tenantId));
      /** Schon vorhanden = bereits synchronisiert, kein Fehler. */
      if (error && error.code !== '23505') throw asError(error);
      return;
    }
    /** ignoreDuplicates verhindert einen 409, wenn ein anderer eindeutiger
     *  Schluessel als das Konfliktziel (z. B. der Primaerschluessel user_id,id)
     *  ausloest. Wurde die Zeile uebersprungen, liegt sie schon vor und wird
     *  gezielt unter Mandanten-Bedingung aktualisiert. */
    const { data: written, error } = await (await client())
      .from(tableOf(collection))
      .upsert(rowOf(item, userId, tenantId), {
        onConflict: 'tenant_id,id',
        ignoreDuplicates: true,
      })
      .select('id');
    /** Die Nummer ist im Mandanten schon vergeben (z. B. durch einen Datensatz
     *  im Papierkorb): naechste freie Nummer vom Server nehmen und anlegen,
     *  statt den neuen Datensatz zu verlieren. */
    if (error?.code === '23505' && !error.message.includes('number')) {
      /** Ein weiterer eindeutiger Schluessel (z. B. ein noch vorhandener
       *  Primaerschluessel aus der Zeit vor den Mandanten) meldet denselben
       *  Datensatz als bereits vorhanden: das ist kein Verlust, sondern der
       *  normale Aktualisierungsfall - unten gezielt aktualisieren. */
      const { data: updated, error: updateError } = await (await client())
        .from(tableOf(collection))
        .update(rowOf(item, userId, tenantId))
        .eq('tenant_id', tenantId)
        .eq('id', item.id)
        .select('id');
      if (updateError) throw asError(updateError);
      if (updated && updated.length > 0) return;
      throw asError(error);
    }
    if (error?.code === '23505' && error.message.includes('number')) {
      const { data: taken, error: readError } = await (await client())
        .from(tableOf(collection))
        .select('number')
        .eq('tenant_id', tenantId);
      if (readError) throw asError(readError);
      const renumbered = {
        ...item,
        number: nextNumber(
          NUMBER_PREFIX[collection],
          (taken ?? []).map((row) => String(row.number ?? '')),
          NUMBER_PAD[collection],
        ),
      };
      const { error: retryError } = await (await client())
        .from(tableOf(collection))
        .insert(rowOf(renumbered, userId, tenantId));
      if (retryError) throw asError(retryError);
      return;
    }
    if (error) throw asError(error);
    if (!written || written.length === 0) {
      const { data: updated, error: updateError } = await (await client())
        .from(tableOf(collection))
        .update(rowOf(item, userId, tenantId))
        .eq('tenant_id', tenantId)
        .eq('id', item.id)
        .select('id');
      if (updateError) throw asError(updateError);
      if (!updated || updated.length === 0) {
        throw new Error('fremder Datensatz mit gleicher id');
      }
    }
  },

  async removeOne(collection: CollectionKey, id: string): Promise<void> {
    const tenantId = await currentTenantId();
    const { error } = await (await client())
      .from(tableOf(collection))
      .delete()
      .eq('tenant_id', tenantId)
      .eq('id', id);
    if (error) throw new Error(error.message);
  },

  async write<K extends CollectionKey>(collection: K, items: EntityOf<K>[]): Promise<void> {
    const [userId, tenantId] = await Promise.all([currentUserId(), currentTenantId()]);
    if (items.length > 0) {
      const { error } = await (await client())
        .from(tableOf(collection))
        .upsert(
          items.map((item) => rowOf(item, userId, tenantId)),
          { onConflict: 'tenant_id,id' },
        );
      if (error) throw new Error(error.message);
    }
    /**
     * Fehlende Datensaetze wandern in den Papierkorb statt verloren zu gehen;
     * endgueltig entfernt werden sie nur ueber den Papierkorb selbst.
     */
    const keep = items.map((item) => item.id);
    const query = (await client())
      .from(tableOf(collection))
      .update({ deleted_at: new Date().toISOString() })
      .eq('tenant_id', tenantId)
      .is('deleted_at', null);
    const { error: trashError } = keep.length
      ? await query.not('id', 'in', `(${keep.map((id) => `"${id}"`).join(',')})`)
      : await query.neq('id', '');
    if (trashError) throw new Error(trashError.message);
  },

  async readSettings(): Promise<Partial<AppSettings> | null> {
    const { data, error } = await (await client()).from('settings').select('data').maybeSingle();
    if (error) throw new Error(error.message);
    return (data?.data as Partial<AppSettings> | undefined) ?? null;
  },

  async writeSettings(settings: AppSettings): Promise<void> {
    const userId = await currentUserId();
    const { error } = await (await client())
      .from('settings')
      .upsert({ user_id: userId, data: settings }, { onConflict: 'user_id' });
    if (error) throw new Error(error.message);
  },

  async readModuleConfig(): Promise<Partial<ModuleConfig> | null> {
    const tenantId = await currentTenantId();
    const { data, error } = await (await client())
      .from('tenant_settings')
      .select('data')
      .eq('tenant_id', tenantId)
      .maybeSingle();
    if (error) {
      if (tenantSettingsMissing(error)) return null;
      throw new Error(error.message);
    }
    return (data?.data as Partial<ModuleConfig> | undefined) ?? null;
  },

  async writeModuleConfig(config: ModuleConfig): Promise<void> {
    const tenantId = await currentTenantId();
    const { error } = await (await client())
      .from('tenant_settings')
      .upsert(
        {
          tenant_id: tenantId,
          data: config,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'tenant_id' },
      );
    if (error) throw new Error(error.message);
  },

  /**
   * Kompletter Ruecksetzer: loescht wirklich alle Datensaetze des eigenen
   * Mandanten in allen Sammlungen - auch den Papierkorb. Ausloeser ist der
   * bestaetigte Reset-Knopf in den Einstellungen; danach ist nichts
   * wiederherstellbar.
   */
  async clear(): Promise<void> {
    const collections = COLLECTIONS.filter((key) => key !== 'users');
    const tenantId = await currentTenantId();
    for (const collection of collections) {
      const { error } = await (await client())
        .from(tableOf(collection))
        .delete()
        .eq('tenant_id', tenantId);
      if (error) throw new Error(error.message);
    }
  },
};
