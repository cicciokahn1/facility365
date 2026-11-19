import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

/**
 * Selbstreparatur des Mandantenplans.
 *
 * Wurde der Mandant versehentlich auf 'trial' gestellt (Demo-Modus, Sperren),
 * kann jedes angemeldete Mitglied seines eigenen Mandanten den Plan wieder
 * auf 'licensed' heben. Der Aufruf wirkt nur auf den Mandanten des Callers.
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
    .select('tenant_id')
    .eq('auth_user_id', user.id)
    .eq('status', 'active')
    .limit(1)
    .maybeSingle();
  if (!membership) {
    return NextResponse.json({ error: 'no_membership' }, { status: 403 });
  }

  const { error } = await service
    .from('tenants')
    .update({ plan: 'licensed', trial_ends_at: null })
    .eq('id', membership.tenant_id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
