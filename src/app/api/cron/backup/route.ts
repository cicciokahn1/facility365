import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

/** Taegliche automatische Datensicherung (Vercel Cron).
    Exportiert saemtliche Sammlungen aller Mandanten als JSON in den
    Supabase-Speicher (Bucket `backups`). Laesst sich nur mit dem
    Cron-Geheimnis aufrufen; der Schluessel liegt ausschliesslich serverseitig. */

const COLLECTIONS = [
  'tenants', 'memberships', 'tenant_settings', 'settings', 'invitations',
  'offer_requests',
  'customers', 'suppliers', 'sources', 'organizations', 'sites',
  'properties', 'buildings', 'rooms', 'assets', 'maintenances',
  'inspections', 'legionella', 'rcd', 'firechecks', 'playgroundchecks',
  'damages', 'orders', 'tickets', 'reports', 'quotes', 'invoices',
  'appointments', 'documents', 'energy', 'solarplants', 'solaryields',
  'keys', 'inventory', 'vehicles', 'tools', 'visitors', 'parking', 'waste',
  'stock', 'hazards', 'outdoorareas', 'winterchecks', 'contracts',
  'cleaningareas', 'cleaners', 'cleaningplans', 'cleaningtasks',
  'cleaningchecks', 'cleaningcomplaints', 'users', 'activities',
  'private_notes', 'private_files', 'oncallperiods', 'oncallincidents',
  'budgets', 'pests', 'absences', 'warranties', 'meterreadings', 'trainings',
];

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET ?? '';
  const auth = request.headers.get('authorization') ?? '';
  if (!secret || auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? '';
  if (!url || !serviceKey) {
    return NextResponse.json({ error: 'not_configured' }, { status: 503 });
  }
  const client = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const backup: Record<string, unknown[]> = {};
  const errors: string[] = [];
  for (const table of COLLECTIONS) {
    const rows: unknown[] = [];
    let from = 0;
    // Seitenweise lesen, damit auch groessere Bestaende vollstaendig sind.
    for (;;) {
      const { data, error } = await client
        .from(table)
        .select('*')
        .range(from, from + 999);
      if (error) {
        errors.push(`${table}: ${error.message}`);
        break;
      }
      rows.push(...(data ?? []));
      if (!data || data.length < 1000) break;
      from += 1000;
    }
    backup[table] = rows;
  }

  const day = new Date().toISOString().slice(0, 10);
  const path = `${day}/facility365-backup.json`;
  const payload = JSON.stringify({ createdAt: new Date().toISOString(), tables: backup });

  await client.storage.createBucket('backups', { public: false }).catch(() => {});
  const { error: uploadError } = await client.storage
    .from('backups')
    .upload(path, payload, { contentType: 'application/json', upsert: true });
  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 500 });
  }

  const counts = Object.fromEntries(
    Object.entries(backup).map(([table, rows]) => [table, rows.length]),
  );
  if (errors.length > 0) console.error('Backup unvollstaendig:', errors);
  return NextResponse.json(
    { ok: errors.length === 0, path, counts, errors },
    { status: errors.length === 0 ? 200 : 500 },
  );
}
