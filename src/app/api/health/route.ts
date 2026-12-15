import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

/** Oeffentlicher Gesundheitscheck fuer die Verfuegbarkeitsueberwachung.
    Gibt keine sensiblen Daten preis - nur ob App und Datenbank erreichbar sind. */
export async function GET() {
  let db = false;
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';
    if (url && anonKey) {
      const client = createClient(url, anonKey, {
        auth: { autoRefreshToken: false, persistSession: false },
      });
      const { error } = await client.from('tenants').select('id').limit(1);
      db = !error;
    }
  } catch {
    db = false;
  }
  return NextResponse.json(
    { ok: db, db, time: new Date().toISOString() },
    { status: db ? 200 : 503 },
  );
}
