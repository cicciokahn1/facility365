'use client';

import Link from 'next/link';
import { Download, ExternalLink, FileText, ShieldAlert } from 'lucide-react';

import { EntityDetail } from '@/components/module/entity-detail';
import { RecordQr } from '@/components/modules/record-qr';
import { Button } from '@/components/ui/button';
import { useCollectionItems } from '@/lib/data/store';
import { downloadDataUrl } from '@/lib/media';
import { useT } from '@/lib/i18n/provider';
import type { DocumentFile, HazardousSubstance } from '@/lib/types';

export function HazardDetail({ id }: { id: string }) {
  return (
    <EntityDetail
      collection="hazards"
      id={id}
      defaultTab="safety"
      extraTabs={(hazard) => [
        {
          value: 'safety',
          labelKey: 'hazard.protectiveTitle',
          content: <HazardSafetyPanel hazard={hazard} />,
        },
        {
          value: 'qr',
          labelKey: 'tab.qr',
          content: (
            <RecordQr
              path={`/hazards/${hazard.id}`}
              number={hazard.number}
              title={hazard.name || hazard.productName}
            />
          ),
        },
      ]}
    />
  );
}

const GHS_IMAGES: Record<string, string> = {
  GHS01: '/ghs/bomb.svg',
  GHS02: '/ghs/flamme.svg',
  GHS03: '/ghs/rondflam.svg',
  GHS04: '/ghs/bottle.svg',
  GHS05: '/ghs/acid.svg',
  GHS06: '/ghs/skull.svg',
  GHS07: '/ghs/exclam.svg',
  GHS08: '/ghs/silhouette.svg',
  GHS09: '/ghs/pollu.svg',
};

function FileList({ files }: { files: DocumentFile[] }) {
  const t = useT();
  if (files.length === 0) {
    return <p className="mt-2 text-sm text-muted-foreground">{t('hazard.noSheet')}</p>;
  }
  return (
    <ul className="mt-2 divide-y rounded-lg border">
      {files.map((file) => (
        <li key={file.id} className="flex items-center gap-2 p-2 text-sm">
          <span className="min-w-0 flex-1 truncate">{file.name}</span>
          <Button
            variant="ghost"
            size="icon"
            aria-label={t('action.download')}
            onClick={() => downloadDataUrl(file.url, file.name)}
          >
            <Download className="size-4" aria-hidden />
          </Button>
        </li>
      ))}
    </ul>
  );
}

function HazardSafetyPanel({ hazard }: { hazard: HazardousSubstance }) {
  const t = useT();
  const documents = useCollectionItems('documents');
  const legacySheet = documents.find((document) => document.id === hazard.safetyDataSheetId);
  const pictograms = hazard.hazardPictograms
    .split(',')
    .map((value) => value.trim().split(' ')[0])
    .filter((code) => code in GHS_IMAGES);
  const safetySheets = hazard.safetySheets ?? [];
  const instructionFiles = hazard.instructionFiles ?? [];

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <section className="rounded-xl border bg-card p-4">
        <h3 className="flex items-center gap-2 font-semibold">
          <ShieldAlert className="size-4" aria-hidden />
          {t('hazard.protectiveTitle')}
        </h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {pictograms.length > 0 ? (
            pictograms.map((code) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={code} src={GHS_IMAGES[code]} alt={code} title={code} className="size-12 object-contain" />
            ))
          ) : (
            <span className="text-sm text-muted-foreground">{t('hazard.noMeasures')}</span>
          )}
        </div>
      </section>

      <section className="rounded-xl border bg-card p-4">
        <h3 className="flex items-center gap-2 font-semibold">
          <FileText className="size-4" aria-hidden />
          {t('hazard.safetyDataSheet')}
        </h3>
        <FileList files={safetySheets} />
        {legacySheet?.file ? (
          <Button variant="outline" className="mt-2" asChild>
            <Link href={`/documents/${legacySheet.id}`}>
              <ExternalLink className="size-4" aria-hidden />
              {legacySheet.title}
            </Link>
          </Button>
        ) : null}
      </section>

      <section className="rounded-xl border bg-card p-4 lg:col-span-2">
        <h3 className="flex items-center gap-2 font-semibold">
          <FileText className="size-4" aria-hidden />
          {t('hazard.operatingInstructions')}
        </h3>
        <FileList files={instructionFiles} />
        <div className="mt-3">
          <SafetyText label={t('common.notes')} value={hazard.notes} />
        </div>
      </section>
    </div>
  );
}

function SafetyText({ label, value }: { label: string; value: string }) {
  if (!value.trim()) return null;
  return (
    <div>
      <dt className="font-medium">{label}</dt>
      <dd className="whitespace-pre-wrap text-muted-foreground">{value}</dd>
    </div>
  );
}
