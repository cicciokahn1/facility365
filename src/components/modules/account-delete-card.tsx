'use client';

/**
 * Konto und Organisation endgueltig loeschen.
 *
 * Gehoert in die Einstellungen und ist nur fuer Inhaber sichtbar.
 * Die tatsaechliche Loeschung laeuft serverseitig ueber /api/account/delete.
 */
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/lib/auth/provider';
import { useT } from '@/lib/i18n/provider';
import { supabase } from '@/lib/supabase/client';

export function AccountDeleteCard() {
  const t = useT();
  const auth = useAuth();
  const router = useRouter();
  const [deleteEmail, setDeleteEmail] = useState('');
  const [deleting, setDeleting] = useState(false);

  if (!auth.enabled || !auth.user) return null;

  const isOwner = ['orgadmin', 'superadmin'].includes(auth.membership?.role ?? '');

  const deleteAccount = async () => {
    if (deleting) return;
    setDeleting(true);
    try {
      const client = await supabase();
      const {
        data: { session },
      } = (await client?.auth.getSession()) ?? { data: { session: null } };
      if (!session?.access_token) throw new Error('session');
      const response = await fetch('/api/account/delete', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ email: deleteEmail.trim().toLowerCase() }),
      });
      const result = (await response.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
      } | null;
      if (!response.ok || result?.ok !== true) {
        throw new Error(result?.error ?? `HTTP ${response.status}`);
      }
      toast.success(t('account.deleted'));
      await auth.signOut();
      router.replace('/login');
    } catch {
      toast.error(t('auth.errorGeneric'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Card className="border-destructive/40">
      <CardHeader>
        <CardTitle className="text-base text-destructive">
          {t('account.dangerTitle')}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-start gap-3">
        <p className="text-sm text-muted-foreground">{t('account.dangerHint')}</p>
        {isOwner ? (
          <>
            <div className="flex w-full flex-col gap-1.5">
              <Label htmlFor="account-delete-email">{t('account.deleteConfirm')}</Label>
              <Input
                id="account-delete-email"
                type="email"
                autoComplete="off"
                value={deleteEmail}
                onChange={(event) => setDeleteEmail(event.target.value)}
                data-testid="account-delete-email"
              />
            </div>
            <Button
              variant="destructive"
              disabled={
                deleting ||
                deleteEmail.trim().toLowerCase() !== (auth.user.email ?? '').toLowerCase()
              }
              onClick={() => void deleteAccount()}
              data-testid="account-delete"
            >
              {t('account.deleteButton')}
            </Button>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">{t('account.deleteOwnerOnly')}</p>
        )}
      </CardContent>
    </Card>
  );
}
