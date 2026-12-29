import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

/**
 * Eigenes Konto und die ganze Organisation endgueltig loeschen.
 *
 * Datenschutz: Ein Kunde muss seine Daten vollstaendig entfernen koennen.
 * Nur Inhaber (orgadmin/superadmin) duerfen das; als Sicherheit muss die
 * eigene E-Mail-Adresse im Aufruf bestaetigt werden. Loescht den Mandanten
 * (alle Fachdaten laufen per Datenbank-Kaskade mit) und danach die
 * Anmeldekonten aller ehemaligen Mitglieder.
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

  /** Missbrauchsschutz: Die eigene E-Mail-Adresse muss nochmals getippt werden. */
  const body = (await request.json().catch(() => null)) as {
    email?: string;
  } | null;
  const confirmEmail = (body?.email ?? '').trim().toLowerCase();
  if (!confirmEmail || confirmEmail !== (user.email ?? '').toLowerCase()) {
    return NextResponse.json({ error: 'email_mismatch' }, { status: 400 });
  }

  const service = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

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

  /** Alle Anmeldekonten des Mandanten merken, bevor die Mitgliedschaften
   *  mit dem Mandanten wegfallen. */
  const { data: members } = await service
    .from('memberships')
    .select('auth_user_id')
    .eq('tenant_id', membership.tenant_id);
  const authUserIds = [...new Set((members ?? []).map((m) => m.auth_user_id as string))];

  /** Mandant loeschen: saemtliche Fachdaten, Einstellungen und
   *  Mitgliedschaften haengen per Fremdschluessel-Kaskade daran. */
  const { error: deleteError } = await service
    .from('tenants')
    .delete()
    .eq('id', membership.tenant_id);
  if (deleteError) {
    return NextResponse.json({ error: deleteError.message }, { status: 500 });
  }

  const errors: string[] = [];
  for (const authUserId of authUserIds) {
    const { error } = await service.auth.admin.deleteUser(authUserId);
    if (error) errors.push(error.message);
  }
  if (errors.length > 0) console.error('Konto-Loeschung teilweise fehlgeschlagen:', errors);

  return NextResponse.json({ ok: errors.length === 0, errors });
}
