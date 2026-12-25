'use client';

/**
 * QR-Scannen aus jeder Ansicht heraus.
 *
 * Der Knopf steht in der Kopfzeile, damit unterwegs kein Umweg ueber das
 * Anlagenmodul noetig ist. Die Kamerabibliothek laedt erst beim Oeffnen.
 *
 * Gehoert der Code zu einer Anlage, erscheint das Aktionsblatt: Kontrolle
 * erfassen, Wartung erfassen, Schaden melden oder die Anlage oeffnen. So
 * wird der Rundgang zur echten Arbeitsweise: scannen, erfassen, weiter.
 */
import { useCallback, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { ClipboardCheck, QrCode, TriangleAlert, Wrench, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { QuickDamageDialog, QuickDamageTarget } from '@/components/modules/quick-damage-dialog';
import { useCollectionItems } from '@/lib/data/store';
import { useT } from '@/lib/i18n/provider';
import { findAsset } from '@/lib/assets/passport';
import { resolveScan } from '@/lib/qr/resolve';
import { Asset } from '@/lib/types';

const CodeScanner = dynamic(
  () => import('@/components/modules/code-scanner').then((module) => module.CodeScanner),
  { ssr: false },
);

export function ScanButton() {
  const t = useT();
  const router = useRouter();
  const assets = useCollectionItems('assets');
  const properties = useCollectionItems('properties');
  const buildings = useCollectionItems('buildings');
  const rooms = useCollectionItems('rooms');
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState(false);
  const [scanned, setScanned] = useState<Asset | null>(null);
  const [reportTarget, setReportTarget] = useState<QuickDamageTarget | null>(null);

  const handleResult = useCallback(
    (text: string) => {
      const asset = findAsset(assets, text.trim());
      if (asset) {
        setScanned(asset);
        return;
      }
      const target = resolveScan(text, assets);
      if (!target) {
        toast.error(t('scanner.noMatch'));
        return;
      }
      router.push(target);
    },
    [assets, router, t],
  );

  const locationOf = (asset: Asset) => {
    const property = properties.find((entry) => entry.id === asset.propertyId);
    const building = buildings.find((entry) => entry.id === asset.buildingId);
    const room = rooms.find((entry) => entry.id === asset.roomId);
    return [property?.name, building?.name, room?.name].filter(Boolean).join(' · ');
  };

  const prefill = (asset: Asset) => {
    const params = new URLSearchParams({ new: '1' });
    if (asset.propertyId) params.set('propertyId', asset.propertyId);
    if (asset.buildingId) params.set('buildingId', asset.buildingId);
    if (asset.roomId) params.set('roomId', asset.roomId);
    params.set('assetId', asset.id);
    return params.toString();
  };

  const go = (path: string) => {
    setScanned(null);
    router.push(path);
  };

  const actions = scanned
    ? [
        {
          icon: ClipboardCheck,
          label: t('scanner.actionInspection'),
          onClick: () => go(`/inspections?${prefill(scanned)}`),
        },
        {
          icon: Wrench,
          label: t('scanner.actionMaintenance'),
          onClick: () => go(`/maintenances?${prefill(scanned)}`),
        },
        {
          icon: TriangleAlert,
          label: t('scanner.actionDamage'),
          onClick: () => {
            setReportTarget({
              title: scanned.name || '',
              location: locationOf(scanned),
              propertyId: scanned.propertyId || '',
              buildingId: scanned.buildingId || '',
              roomId: scanned.roomId || '',
              assetId: scanned.id,
            });
            setScanned(null);
          },
        },
      ]
    : [];

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        className="size-9"
        aria-label={t('action.scan')}
        data-testid="header-scan"
        onClick={() => {
          setUsed(true);
          setOpen(true);
        }}
      >
        <QrCode className="size-5" aria-hidden />
      </Button>
      {used ? <CodeScanner open={open} onOpenChange={setOpen} onResult={handleResult} /> : null}

      <Dialog open={Boolean(scanned)} onOpenChange={(next) => !next && setScanned(null)}>
        <DialogContent className="max-w-sm">
          <DialogTitle>{scanned?.name}</DialogTitle>
          <DialogDescription>
            {scanned ? locationOf(scanned) || t('scanner.whatNext') : ''}
          </DialogDescription>
          <div className="flex flex-col gap-2" data-testid="scan-actions">
            {actions.map((action) => (
              <button
                key={action.label}
                type="button"
                onClick={action.onClick}
                className="flex min-h-14 items-center gap-3 rounded-xl border px-4 text-left transition-colors hover:border-primary/50 hover:bg-accent"
              >
                <action.icon className="size-5 shrink-0 text-primary" aria-hidden />
                <span className="min-w-0 flex-1 text-sm font-medium">{action.label}</span>
                <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
              </button>
            ))}
            <button
              type="button"
              onClick={() => scanned && go(`/assets/${scanned.number}`)}
              className="flex min-h-12 items-center gap-3 rounded-xl px-4 text-left text-sm text-muted-foreground transition-colors hover:bg-accent"
            >
              <span className="min-w-0 flex-1">{t('scanner.actionOpen')}</span>
              <ChevronRight className="size-4 shrink-0" aria-hidden />
            </button>
          </div>
        </DialogContent>
      </Dialog>

      <QuickDamageDialog
        open={Boolean(reportTarget)}
        onOpenChange={(next) => {
          if (!next) setReportTarget(null);
        }}
        target={reportTarget}
      />
    </>
  );
}
