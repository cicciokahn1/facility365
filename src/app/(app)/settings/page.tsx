'use client';

/**
 * Einstellungen.
 *
 * Es wird mit einem Entwurf gearbeitet: nichts wirkt vor dem Speichern,
 * Abbrechen stellt den gespeicherten Stand wieder her.
 */
import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { DemoDataButton, DemoDataRemoveButton } from '@/components/modules/demo-data';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { BRAND_LOGO_DATA_URL, BRAND_LOGO_SRC, isBrandLogo } from '@/lib/branding/logo';
import { STORAGE_BUDGET, storageUsage } from '@/lib/data/repository';
import { useClearAllData, useCollectionItems } from '@/lib/data/store';
import { LANGUAGES, useT } from '@/lib/i18n/provider';
import { INTEGRATIONS } from '@/lib/integrations/registry';
import { moduleByKey } from '@/lib/modules';
import { usePushPermission } from '@/lib/notifications/reminders';
import {
  registerPushSubscription,
  unregisterPushSubscription,
} from '@/lib/notifications/push-subscription';
import {
  OPTIONAL_MODULES,
  PACKAGE_KEYS,
  disabledByPackage,
  packageModules,
  packagePrice,
  packageLabelKey,
  packageTargetKey,
} from '@/lib/packages/packages';
import { ADDON_PRICES, addonModulesOf } from '@/lib/packages/catalog';
import { SUPPORT_EMAIL } from '@/lib/branding/support';
import { useSettings } from '@/lib/settings/provider';
import { supabase } from '@/lib/supabase/client';
import { useAccess } from '@/lib/auth/scope';
import {
  AppSettings,
  IndustryPackage,
  Language,
  LicenseConfig,
  ModuleKey,
  NotifyEvent,
  OrganizationSubscription,
  ThemeMode,
} from '@/lib/types';
import { cn } from '@/lib/utils';
import { formatBytes, formatMoney } from '@/lib/utils/format';

/** Das Formular wird erst eingehaengt, wenn die gespeicherten Werte vorliegen. */
const NOTIFY_EVENTS: NotifyEvent[] = ['assigned', 'newOrders', 'maintenance', 'reports', 'status'];

export default function SettingsPage() {
  const t = useT();
  const { settings, ready } = useSettings();
  if (!ready) return <p className="text-sm text-muted-foreground">{t('common.loading')}</p>;
  return <SettingsForm settings={settings} />;
}

function SettingsForm({ settings }: { settings: AppSettings }) {
  const t = useT();
  const access = useAccess();
  /** Paketauswahl, Modulschalter und Schnittstellen sind Admin-Aufgaben. */
  const canAdmin = access.scope.manageUsers;
  const { settings: live, save } = useSettings();
  const push = usePushPermission();
  const clearAll = useClearAllData();
  const cleaners = useCollectionItems('cleaners');
  const users = useCollectionItems('users');
  const [draft, setDraft] = useState<AppSettings>(settings);
  const [usage] = useState(() => storageUsage());
  const [resetOpen, setResetOpen] = useState(false);
  const [subscribeOpen, setSubscribeOpen] = useState(false);
  const [buyModule, setBuyModule] = useState<ModuleKey | null>(null);
  const subscription: OrganizationSubscription = draft.subscription ?? {
    package: draft.industryPackage,
    yearlyPrice: packagePrice(draft.industryPackage)?.yearly ?? 0,
    setupFee: 0,
    contractStart: '',
    nextRenewal: '',
    currency: 'CHF',
  };

  const set = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) =>
    setDraft((current) => ({ ...current, [key]: value }));

  const enablePush = async () => {
    if (push.install) {
      toast.info(t('notify.installTitle'), { description: t('notify.installHint') });
      return;
    }
    const result = await push.request();
    if (result === 'granted') {
      const registered = await registerPushSubscription().catch(() => false);
      set('notificationsEnabled', true);
      toast.success(registered ? t('notify.enabled') : t('notify.enabledLocal'));
    } else if (result === 'denied') {
      toast.error(t('notify.denied'));
    } else {
      toast.info(t('notify.unsupported'));
    }
  };

  /**
   * Paket und Modulschalter wirken sofort und werden sofort gespeichert, damit
   * sie auch beim Wechsel auf eine andere Seite erhalten bleiben. Uebrige
   * Felder bleiben bis zum Speichern ein Entwurf.
   */
  const persist = async (next: AppSettings) => {
    try {
      await save(next);
      toast.success(t('settings.saved'));
    } catch (error) {
      toast.error(
        `${t('settings.saveFailed')} ${error instanceof Error ? error.message : ''}`.trim(),
      );
    }
  };

  const applyModules = (industryPackage: IndustryPackage, disabledModules: ModuleKey[]) => {
    const yearly = packagePrice(industryPackage)?.yearly;
    const nextSubscription: OrganizationSubscription = {
      ...subscription,
      package: industryPackage,
      yearlyPrice:
        subscription.package === industryPackage || yearly === undefined
          ? subscription.yearlyPrice
          : yearly,
    };
    setDraft((current) => ({ ...current, industryPackage, disabledModules, subscription: nextSubscription }));
    void persist({ ...live, industryPackage, disabledModules, subscription: nextSubscription });
  };

  /**
   * Gebuchte Lizenz: sobald ein Paket gekauft ist, duerfen nur dessen Module
   * (plus zugebuchte Zusatzmodule) eingeschaltet werden. Ohne Lizenz bleibt
   * alles waehlbar - Testphase und Bestandskunden unveraendert.
   */
  const licensedModules = draft.license
    ? new Set<ModuleKey>([
        ...packageModules(draft.license.package),
        ...draft.license.addons,
        /** Die Pikett-Einheit deckt Plan und Meldungen mit ab. */
        ...(draft.license.addons.includes('oncall')
          ? (['oncallperiods', 'oncallincidents'] as ModuleKey[])
          : []),
      ])
    : null;
  /** Zubuchbare Zusatzmodule des gebuchten Pakets mit ihrem Monatspreis. */
  const purchasableAddons = draft.license
    ? new Set<ModuleKey>(addonModulesOf(draft.license.package))
    : new Set<ModuleKey>();
  const presetAllowed = (key: IndustryPackage) =>
    licensedModules === null ||
    packageModules(key).every((module) => licensedModules.has(module));
  const moduleLicensed = (module: ModuleKey) =>
    licensedModules === null || licensedModules.has(module);
  const upgradeMail = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(t('settings.upgradeSubject'))}`;

  /**
   * Selbstbedienungs-Abo wie bei Spotify: Paket waehlen, bestaetigen, sofort
   * aktiv. Die Buchung legt die Lizenz auf das gewaehlte Paket fest; zusaetzlich
   * eingeschaltete Module bleiben als Zusatzmodule gebucht.
   */
  const subscribe = () => {
    const pkg = draft.industryPackage;
    if (!pkg || pkg === 'custom' || packagePrice(pkg)?.yearly === undefined) {
      toast.error(t('settings.subscribeNeedsPackage'));
      return;
    }
    const now = new Date();
    const renewal = new Date(now);
    renewal.setFullYear(renewal.getFullYear() + 1);
    const addons = OPTIONAL_MODULES.filter(
      (module) =>
        !draft.disabledModules.includes(module) && !packageModules(pkg).includes(module),
    );
    const nextSubscription: OrganizationSubscription = {
      package: pkg,
      yearlyPrice: packagePrice(pkg)?.yearly ?? 0,
      setupFee: 0,
      contractStart: now.toISOString(),
      nextRenewal: renewal.toISOString(),
      currency: 'CHF',
    };
    const license: LicenseConfig = { package: pkg, addons };
    const disabledModules = OPTIONAL_MODULES.filter(
      (module) => !packageModules(pkg).includes(module) && !addons.includes(module),
    );
    setDraft((current) => ({
      ...current,
      industryPackage: pkg,
      disabledModules,
      subscription: nextSubscription,
      license,
    }));
    void persist({
      ...live,
      industryPackage: pkg,
      disabledModules,
      subscription: nextSubscription,
      license,
    });
    /** Buchung hebt die Testversion auf; schlaegt der Mandantenzugriff fehl,
     *  bleibt die Lizenz die fuehrende Sperre. */
    const tenantId = access.scope.organizationId;
    if (tenantId) {
      void supabase().then((client) =>
        client
          ? client
              .from('tenants')
              .update({ plan: 'licensed' })
              .eq('id', tenantId)
              .then(() => undefined)
          : undefined,
      );
    }
    setSubscribeOpen(false);
    toast.success(t('settings.subscribed'));
  };

  /** Zusatzmodul direkt buchen: landet in der Lizenz und wird sofort aktiv. */
  const buyAddon = (module: ModuleKey) => {
    if (!draft.license) return;
    const addons = [...new Set([...draft.license.addons, module])];
    const license: LicenseConfig = { ...draft.license, addons };
    /** Einzeln zusammengestellte Module = individuelles Paket: das Abo wechselt
     *  auf Enterprise, der Jahrespreis ist Paketpreis plus 12x Modulpreise. */
    const addonYear = 12 * addons.reduce((sum, key) => sum + (ADDON_PRICES[key] ?? 0), 0);
    const nextSubscription: OrganizationSubscription = {
      ...(draft.subscription ?? subscription),
      package: 'enterprise',
      yearlyPrice: (packagePrice(license.package)?.yearly ?? 0) + addonYear,
    };
    const disabledModules = draft.disabledModules.filter((key) => key !== module);
    setDraft((current) => ({
      ...current,
      disabledModules,
      license,
      subscription: nextSubscription,
    }));
    void persist({ ...live, disabledModules, license, subscription: nextSubscription });
    setBuyModule(null);
    toast.success(t('settings.addonBooked', { module: t(moduleByKey(module).labelKey) }));
  };

  /** Paket = Ausgangskonfiguration; Schalter darunter sind die Ueberschreibung und haben Vorrang. */
  const choosePackage = (key: IndustryPackage) => {
    if (!presetAllowed(key)) {
      toast.error(t('settings.packageLocked'));
      return;
    }
    applyModules(key, key === 'custom' ? draft.disabledModules : disabledByPackage(key));
  };

  const toggleModule = (module: ModuleKey, active: boolean) => {
    if (!moduleLicensed(module)) {
      toast.error(t('settings.moduleLocked'));
      return;
    }
    applyModules(
      draft.industryPackage,
      active
        ? draft.disabledModules.filter((key) => key !== module)
        : draft.disabledModules.includes(module)
          ? draft.disabledModules
          : [...draft.disabledModules, module],
    );
  };

  return (
    <div className="flex max-w-3xl flex-col gap-4">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">{t('module.settings')}</h1>
      </header>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t('settings.company')}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          <Field label={t('settings.companyName')}>
            <Input
              data-testid="company-name"
              value={draft.companyName}
              onChange={(event) => set('companyName', event.target.value)}
            />
          </Field>
          <Field label={t('settings.vatNumber')}>
            <Input value={draft.companyVat} onChange={(event) => set('companyVat', event.target.value)} />
          </Field>
          <Field label={t('common.street')}>
            <Input
              value={draft.companyAddress.street}
              onChange={(event) =>
                set('companyAddress', { ...draft.companyAddress, street: event.target.value })
              }
            />
          </Field>
          <div className="grid grid-cols-3 gap-2">
            <Field label={t('common.zip')}>
              <Input
                value={draft.companyAddress.zip}
                onChange={(event) =>
                  set('companyAddress', { ...draft.companyAddress, zip: event.target.value })
                }
              />
            </Field>
            <div className="col-span-2">
              <Field label={t('common.city')}>
                <Input
                  value={draft.companyAddress.city}
                  onChange={(event) =>
                    set('companyAddress', { ...draft.companyAddress, city: event.target.value })
                  }
                />
              </Field>
            </div>
          </div>
          <Field label={t('common.phone')}>
            <Input
              type="tel"
              value={draft.companyPhone}
              onChange={(event) => set('companyPhone', event.target.value)}
            />
          </Field>
          <Field label={t('common.email')}>
            <Input
              type="email"
              value={draft.companyEmail}
              onChange={(event) => set('companyEmail', event.target.value)}
            />
          </Field>
          <div className="sm:col-span-2">
            <Field label={t('settings.logo')}>
              <div className="flex flex-wrap items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element -- Data-URL aus den Einstellungen */}
                <img
                  src={isBrandLogo(draft.companyLogo) ? BRAND_LOGO_SRC : draft.companyLogo}
                  alt=""
                  data-testid="settings-logo"
                  className="h-14 w-auto max-w-[180px] rounded border bg-white object-contain p-1"
                />
                <Input
                  type="file"
                  accept="image/png,image/jpeg,image/svg+xml"
                  className="h-11 max-w-xs"
                  data-testid="logo-upload"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => set('companyLogo', String(reader.result));
                    reader.readAsDataURL(file);
                  }}
                />
                {isBrandLogo(draft.companyLogo) ? null : (
                  <Button
                    variant="outline"
                    className="h-11"
                    data-testid="logo-reset"
                    onClick={() => set('companyLogo', BRAND_LOGO_DATA_URL)}
                  >
                    {t('settings.logoReset')}
                  </Button>
                )}
              </div>
            </Field>
            <p className="pt-1 text-xs text-muted-foreground">{t('settings.logoHint')}</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t('settings.profile')}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          <Field label={t('settings.profileName')}>
            <Input
              data-testid="profile-name"
              value={draft.profileName}
              onChange={(event) => set('profileName', event.target.value)}
            />
          </Field>
          <Field label={t('common.email')}>
            <Input
              type="email"
              value={draft.profileEmail}
              onChange={(event) => set('profileEmail', event.target.value)}
            />
          </Field>
          <Field label={t('settings.role')}>
            <Input value={draft.profileRole} onChange={(event) => set('profileRole', event.target.value)} />
          </Field>
          <Field label={t('user.signedInAs')}>
            <Select
              value={draft.activeUserId || 'none'}
              onValueChange={(value) => set('activeUserId', value === 'none' ? '' : value)}
            >
              <SelectTrigger className="w-full" data-testid="active-user-select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">{t('common.notSet')}</SelectItem>
                {users.map((user) => (
                  <SelectItem key={user.id} value={user.id}>
                    {user.name || user.email || user.number}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <p className="text-xs text-muted-foreground sm:col-span-2">{t('user.signedInHint')}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t('settings.appearance')}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          <Field label={t('settings.language')}>
            <Select
              value={draft.language}
              onValueChange={(value) => set('language', value as Language)}
            >
              <SelectTrigger className="w-full" data-testid="language-select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LANGUAGES.map((language) => (
                  <SelectItem key={language.value} value={language.value}>
                    {language.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label={t('settings.theme')}>
            <Select value={draft.theme} onValueChange={(value) => set('theme', value as ThemeMode)}>
              <SelectTrigger className="w-full" data-testid="theme-select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="light">{t('settings.theme.light')}</SelectItem>
                <SelectItem value="dark">{t('settings.theme.dark')}</SelectItem>
                <SelectItem value="system">{t('settings.theme.system')}</SelectItem>
              </SelectContent>
            </Select>
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t('settings.billing')}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          <Field label={t('settings.currency')}>
            <Input value={draft.currency} onChange={(event) => set('currency', event.target.value)} />
          </Field>
          <Field label={t('settings.vatRate')}>
            <Input
              type="number"
              step="0.1"
              value={draft.vatRate}
              onChange={(event) => set('vatRate', Number(event.target.value))}
            />
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t('settings.paymentData')}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          <Field label={t('settings.paymentRecipient')}>
            <Input value={draft.paymentRecipient} onChange={(event) => set('paymentRecipient', event.target.value)} />
          </Field>
          <Field label={t('settings.paymentBank')}>
            <Input value={draft.paymentBank} onChange={(event) => set('paymentBank', event.target.value)} />
          </Field>
          <Field label={t('settings.paymentIban')}>
            <Input value={draft.paymentIban} onChange={(event) => set('paymentIban', event.target.value)} />
          </Field>
          <Field label={t('settings.paymentQrIban')}>
            <Input value={draft.paymentQrIban} onChange={(event) => set('paymentQrIban', event.target.value)} />
          </Field>
          <Field label={t('settings.paymentBic')}>
            <Input value={draft.paymentBic} onChange={(event) => set('paymentBic', event.target.value)} />
          </Field>
          <Field label={t('settings.paymentReferenceType')}>
            <Select
              value={draft.paymentReferenceType}
              onValueChange={(value) => set('paymentReferenceType', value as AppSettings['paymentReferenceType'])}
            >
              <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="QRR">QR-Referenz</SelectItem>
                <SelectItem value="SCOR">Creditor Reference (SCOR)</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <div className="sm:col-span-2">
            <Field label={t('settings.paymentAddress')}>
              <div className="grid gap-2 sm:grid-cols-2">
                <Input
                  placeholder={t('common.street')}
                  value={draft.paymentAddress.street}
                  onChange={(event) => set('paymentAddress', { ...draft.paymentAddress, street: event.target.value })}
                />
                <Input
                  placeholder={`${t('common.zip')} / ${t('common.city')}`}
                  value={[draft.paymentAddress.zip, draft.paymentAddress.city].filter(Boolean).join(' ')}
                  onChange={(event) => {
                    const [zip = '', ...city] = event.target.value.split(' ');
                    set('paymentAddress', { ...draft.paymentAddress, zip, city: city.join(' ') });
                  }}
                />
              </div>
            </Field>
          </div>
        </CardContent>
      </Card>

      {canAdmin ? (
        <>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t('settings.package')}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <p className="text-sm text-muted-foreground">{t('settings.packageHint')}</p>
          <Field label={t('settings.package')}>
            <Select
              value={draft.industryPackage || 'all'}
              onValueChange={(value) =>
                choosePackage(value === 'all' ? '' : (value as IndustryPackage))
              }
            >
              <SelectTrigger className="w-full" data-testid="package-select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PACKAGE_KEYS.map((key) => (
                  <SelectItem key={key || 'all'} value={key || 'all'} disabled={!presetAllowed(key)}>
                    <span className="flex flex-col">
                      <span>{t(packageLabelKey(key))}</span>
                      {packageTargetKey(key) && (
                        <span className="block text-xs text-muted-foreground">
                          {t(packageTargetKey(key)!)}
                        </span>
                      )}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {packageTargetKey(draft.industryPackage) && (
              <p className="text-xs text-muted-foreground">
                {t('package.targetGroup')}: {t(packageTargetKey(draft.industryPackage)!)}
              </p>
            )}
          </Field>
          <div className="grid gap-1 sm:grid-cols-2" data-testid="package-modules">
            {OPTIONAL_MODULES.map((module) => (
              <label
                key={module}
                className={cn(
                  'flex items-center justify-between gap-4 rounded-lg border px-3 py-2',
                  !moduleLicensed(module) && 'opacity-50',
                )}
              >
                <span className="text-sm">{t(moduleByKey(module).labelKey)}</span>
                {moduleLicensed(module) ? (
                  <Switch
                    checked={!draft.disabledModules.includes(module)}
                    onCheckedChange={(checked) => toggleModule(module, checked)}
                    data-testid={`package-module-${module}`}
                  />
                ) : purchasableAddons.has(module) && ADDON_PRICES[module] !== undefined ? (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setBuyModule(module)}
                    data-testid={`addon-buy-${module}`}
                  >
                    {t('settings.buyAddon', { price: formatMoney(ADDON_PRICES[module]!) })}
                  </Button>
                ) : (
                  <Switch checked={false} disabled data-testid={`package-module-${module}`} />
                )}
              </label>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">{t('settings.moduleOverrideHint')}</p>
          {licensedModules !== null ? (
            <>
              <p
                className="rounded-lg border border-success/40 bg-success/5 px-3 py-2 text-sm"
                data-testid="subscription-active"
              >
                {t('settings.subscriptionActive', {
                  package: t(
                    packageLabelKey(
                      draft.subscription?.package ?? draft.license?.package ?? '',
                    ),
                  ),
                  price: formatMoney(
                    draft.subscription?.yearlyPrice ??
                      packagePrice(draft.license?.package ?? '')?.yearly ??
                      0,
                  ),
                })}
                {draft.subscription?.nextRenewal
                  ? ` ${t('settings.renewsAt', {
                      date: new Date(draft.subscription.nextRenewal).toLocaleDateString('de-CH'),
                    })}`
                  : ''}
              </p>
              <p className="text-xs text-muted-foreground">
                {t('settings.licenseHint')}{' '}
                <a className="text-primary underline" href={upgradeMail}>
                  {t('settings.upgradeRequest')}
                </a>
              </p>
            </>
          ) : (
            <div className="flex flex-col gap-2 rounded-lg border px-3 py-2">
              <Button
                className="w-fit"
                onClick={() => setSubscribeOpen(true)}
                data-testid="settings-subscribe"
              >
                {t('settings.subscribe')}
              </Button>
              <p className="text-xs text-muted-foreground">{t('settings.subscribeHint')}</p>
            </div>
          )}
          <label className="mt-2 flex items-center justify-between gap-4 rounded-lg border px-3 py-2">
            <span className="text-sm">
              <span className="block font-medium">{t('settings.simpleMode')}</span>
              <span className="block text-xs text-muted-foreground">{t('settings.simpleModeHint')}</span>
            </span>
            <Switch
              checked={draft.simpleMode !== false}
              onCheckedChange={(checked) => {
                set('simpleMode', checked);
                void persist({ ...live, simpleMode: checked });
              }}
              data-testid="settings-simple-mode"
            />
          </label>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t('settings.integrations')}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <p className="text-sm text-muted-foreground">{t('settings.integrationsHint')}</p>
          <ul className="grid gap-2 sm:grid-cols-2" data-testid="integration-list">
            {INTEGRATIONS.map((integration) => (
              <li
                key={integration.key}
                data-testid={`integration-${integration.key}`}
                className="flex flex-col gap-1 rounded-lg border px-3 py-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium">{t(integration.labelKey)}</span>
                  <span
                    className={cn(
                      'rounded-full border px-2 py-0.5 text-[11px]',
                      integration.status === 'available'
                        ? 'border-success/40 text-success'
                        : 'text-muted-foreground',
                    )}
                  >
                    {t(
                      integration.status === 'available'
                        ? 'integration.available'
                        : 'integration.prepared',
                    )}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">{t(integration.textKey)}</p>
                {integration.href ? (
                  <Link
                    href={integration.href}
                    className="text-xs font-medium text-primary underline-offset-2 hover:underline"
                  >
                    {t('settings.integrationOpen')}
                  </Link>
                ) : null}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
        </>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t('settings.cleaning')}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <p className="text-sm text-muted-foreground">{t('settings.cleaningHint')}</p>
          <Field label={t('settings.cleaningCleaner')}>
            <Select
              value={draft.cleaningCleanerId || 'none'}
              onValueChange={(value) => set('cleaningCleanerId', value === 'none' ? '' : value)}
            >
              <SelectTrigger data-testid="settings-cleaner">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">{t('common.none')}</SelectItem>
                {cleaners.map((cleaner) => (
                  <SelectItem key={cleaner.id} value={cleaner.id}>
                    {[cleaner.firstName, cleaner.name].filter(Boolean).join(' ') || cleaner.number}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <label className="flex items-center justify-between gap-4">
            <span className="text-sm">{t('settings.cleaningOwnOnly')}</span>
            <Switch
              checked={draft.cleaningOwnTasksOnly}
              onCheckedChange={(checked) => set('cleaningOwnTasksOnly', checked)}
              data-testid="settings-cleaning-own"
            />
          </label>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t('settings.notifications')}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <label className="flex items-center justify-between gap-4">
            <span className="text-sm">{t('settings.notificationsOn')}</span>
            <Switch
              checked={draft.notificationsEnabled}
              onCheckedChange={(checked) => {
                set('notificationsEnabled', checked);
                if (!checked) {
                  void unregisterPushSubscription().then(() => toast.info(t('notify.unsubscribed')));
                } else if (push.permission === 'granted') {
                  void registerPushSubscription();
                }
              }}
              data-testid="settings-push-toggle"
            />
          </label>
          {draft.notificationsEnabled && push.permission !== 'granted' ? (
            <Button variant="outline" className="w-fit" onClick={() => void enablePush()} data-testid="settings-push-enable">
              {t('notify.enable')}
            </Button>
          ) : null}
          <p className="text-xs text-muted-foreground">
            {push.permission === 'granted'
              ? t('notify.active')
              : push.permission === 'denied'
                ? t('notify.denied')
                : push.install
                  ? t('notify.installHint')
                  : t('settings.pushHint')}
          </p>
          {draft.notificationsEnabled ? (
            <div className="flex flex-col gap-2 rounded-lg border p-3">
              <p className="text-sm font-medium">{t('settings.notifyEvents')}</p>
              {NOTIFY_EVENTS.map((event) => (
                <label key={event} className="flex items-center justify-between gap-4">
                  <span className="text-sm">{t(`notify.event.${event}`)}</span>
                  <Switch
                    checked={draft.notificationEvents?.[event] !== false}
                    onCheckedChange={(checked) =>
                      set('notificationEvents', { ...draft.notificationEvents, [event]: checked })
                    }
                  />
                </label>
              ))}
            </div>
          ) : null}
          <label className="flex items-center justify-between gap-4">
            <span className="text-sm">{t('settings.emailNotifications')}</span>
            <Switch
              checked={draft.emailNotifications}
              onCheckedChange={(checked) => set('emailNotifications', checked)}
            />
          </label>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t('settings.account')}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-start gap-3">
          <p className="text-sm text-muted-foreground">{t('settings.accountHint')}</p>
          <Button variant="outline" asChild data-testid="settings-account">
            <Link href="/account">{t('account.title')}</Link>
          </Button>
          <p className="text-sm text-muted-foreground">{t('settings.trashHint')}</p>
          <Button variant="outline" asChild data-testid="settings-trash">
            <Link href="/trash">{t('trash.title')}</Link>
          </Button>
          <p className="text-sm text-muted-foreground">{t('help.intro')}</p>
          <Button variant="outline" asChild data-testid="settings-help">
            <Link href="/help">{t('help.title')}</Link>
          </Button>
          <Button variant="outline" asChild data-testid="settings-legal">
            <Link href="/legal">{t('legal.title')}</Link>
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t('settings.data')}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-start gap-3">
          <p className="text-sm text-muted-foreground">{t('settings.storageInfo')}</p>
          <p className="text-sm">
            {t('settings.storageUsed')}: {formatBytes(usage)} / {formatBytes(STORAGE_BUDGET)}
          </p>
          <DemoDataButton />
          <DemoDataRemoveButton />
          <Button variant="outline" onClick={() => setResetOpen(true)} data-testid="reset-data">
            {t('settings.reset')}
          </Button>
        </CardContent>
      </Card>

      <div className="safe-bottom sticky bottom-16 flex justify-end gap-2 rounded-xl border bg-card/95 p-3 backdrop-blur lg:bottom-4">
        <Button variant="outline" onClick={() => setDraft(live)} data-testid="settings-cancel">
          {t('action.cancel')}
        </Button>
        <Button
          data-testid="settings-save"
          onClick={() => void persist(draft)}
        >
          {t('action.save')}
        </Button>
      </div>

      <AlertDialog open={resetOpen} onOpenChange={setResetOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('settings.reset')}</AlertDialogTitle>
            <AlertDialogDescription>{t('settings.resetConfirm')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('action.cancel')}</AlertDialogCancel>
            <AlertDialogAction
              data-testid="reset-confirm"
              onClick={() => {
                clearAll();
                toast.success(t('toast.deleted'));
              }}
            >
              {t('action.confirm')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={subscribeOpen} onOpenChange={setSubscribeOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('settings.subscribeTitle')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('settings.subscribeText', {
                package: t(packageLabelKey(draft.industryPackage)),
                price: formatMoney(packagePrice(draft.industryPackage)?.yearly ?? 0),
              })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('action.cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={subscribe} data-testid="settings-subscribe-confirm">
              {t('settings.subscribeConfirm')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={buyModule !== null} onOpenChange={(open) => !open && setBuyModule(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('settings.buyAddonTitle')}</AlertDialogTitle>
            <AlertDialogDescription>
              {buyModule &&
                t('settings.buyAddonText', {
                  module: t(moduleByKey(buyModule).labelKey),
                  price: formatMoney(ADDON_PRICES[buyModule] ?? 0),
                })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('action.cancel')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => buyModule && buyAddon(buyModule)}
              data-testid="settings-addon-confirm"
            >
              {t('settings.buyAddonConfirm')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label>{label}</Label>
      {children}
    </div>
  );
}
