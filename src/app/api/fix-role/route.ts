import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

/**
 * Selbstreparatur der eigenen Rolle.
 *
 * Wurde die eigene Rolle in der Benutzerverwaltung versehentlich
 * eingeschraenkt (z. B. auf Hauswart), sperrt man sich damit selbst aus.
 * Die Mitgliedschaft in der Datenbank weiss noch, wer Inhaber ist: Darf
 * die Mitgliedschaft Verwaltungsrechte (orgadmin/superadmin), stellt dieser
 * Aufruf die Rolle im eigenen Benutzerdatensatz wieder her. Er wirkt nur
 * auf den eigenen Datensatz des eigenen Mandanten.
 */
export async function POST(request: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? '';
  if (!url || !anonKey || !serviceKey) {
    return NextResponse.json({ error: 'not_configured' }, { status: 500 });
  }
  const token = (request.headers.get('authorization') ?? '').replace(
    /^bearer /i,
    '',
  );
  if (!token) {
    return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
  }

  const anon = createClient(url, anonKey);
  const {
    data: { user },
    error: authError,
  } = await anon.auth.getUser(token);
  if (authError || !user) {
    return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
  }

  const service = createClient(url, serviceKey);
  const { data: membership } = await service
    .from('memberships')
    .select('tenant_id, role')
    .eq('auth_user_id', user.id)
    .eq('status', 'active')
    .limit(1)
    .maybeSingle();
  if (!membership || !['orgadmin', 'superadmin'].includes(membership.role)) {
    return NextResponse.json({ error: 'not_admin' }, { status: 403 });
  }

  /** Eigenen Benutzerdatensatz im Mandanten finden: ueber die Kennung der
   *  Anmeldung oder die E-Mail-Adresse. */
  const { data: rows } = await service
    .from('users')
    .select('id, data')
    .eq('tenant_id', membership.tenant_id);
  const email = (user.email ?? '').toLowerCase();
  const mine = (rows ?? []).find((row) => {
    const data = (row.data ?? {}) as Record<string, unknown>;
    const external = typeof data.externalId === 'string' ? data.externalId : '';
    const mail = typeof data.email === 'string' ? data.email.toLowerCase() : '';
    return external === user.id || (mail !== '' && mail === email);
  });
  if (!mine) {
    return NextResponse.json({ error: 'user_record_missing' }, { status: 404 });
  }

  const data = {
    ...(mine.data as Record<string, unknown>),
    role: membership.role,
    updatedAt: new Date().toISOString(),
  };
  const { error } = await service
    .from('users')
    .update({ data })
    .eq('tenant_id', membership.tenant_id)
    .eq('id', mine.id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
