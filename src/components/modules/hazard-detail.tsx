'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { Download, ExternalLink, FileText, ShieldAlert, Upload } from 'lucide-react';
import { toast } from 'sonner';

import { EntityDetail } from '@/components/module/entity-detail';
import { RecordQr } from '@/components/modules/record-qr';
import { Button } from '@/components/ui/button';
import { useCollection, useCollectionItems } from '@/lib/data/store';
import {
  LINKED_DOCUMENT_ACCEPT,
  documentFromFile,
  downloadDataUrl,
  isLinkedDocument,
} from '@/lib/media';
import { useSettings } from '@/lib/settings/provider';
import { useT } from '@/lib/i18n/provider';
import type { HazardousSubstance } from '@/lib/types';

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

function HazardSafetyPanel({ hazard }: { hazard: HazardousSubstance }) {
  const t = useT();
  const { settings } = useSettings();
  const documents = useCollectionItems('documents');
  const documentsApi = useCollection('documents');
  const hazardsApi = useCollection('hazards');
  const inputRef = useRef<HTMLInputElement>(null);
  const safetyDataSheet = documents.find((document) => document.id === hazard.safetyDataSheetId);
  const pictograms = hazard.hazardPictograms
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);

  const uploadSheet = async (files: FileList | null) => {
    const selected = files?.[0];
    if (!selected) return;
    if (!isLinkedDocument(selected)) {
      toast.error(t('documents.wrongType'));
      return;
    }
    const user = settings.profileName || settings.companyName;
    const file = await documentFromFile(selected, user);
    const document = documentsApi.create(
      {
        title: selected.name.replace(/\.[^.]+$/, ''),
        category: 'inspection',
        file,
        propertyId: hazard.propertyId,
      },
      user,
    );
    hazardsApi.update(hazard.id, { safetyDataSheetId: document.id }, 'history.updated', user);
    toast.success(t('toast.saved'));
  };

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <section className="rounded-xl border bg-card p-4">
        <h3 className="flex items-center gap-2 font-semibold">
          <ShieldAlert className="size-4" aria-hidden />
          {t('hazard.protectiveTitle')}
        </h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {pictograms.length > 0 ? (
            pictograms.map((pictogram) => (
              <span key={pictogram} className="rounded-md border bg-red-50 px-3 py-2 text-sm font-semibold text-red-800">
                {pictogram}
              </span>
            ))
          ) : (
            <span className="text-sm text-muted-foreground">{t('hazard.noMeasures')}</span>
          )}
        </div>
        <div className="mt-4 grid gap-3 text-sm">
          <SafetyText label={t('hazard.operatingInstructions')} value={hazard.storageInstructions} />
          <SafetyText label={t('common.notes')} value={hazard.notes} />
        </div>
      </section>

      <section className="rounded-xl border bg-card p-4">
        <h3 className="flex items-center gap-2 font-semibold">
          <FileText className="size-4" aria-hidden />
          {t('hazard.safetyTitle')}
        </h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {safetyDataSheet?.file ? (
            <>
              <Button onClick={() => downloadDataUrl(safetyDataSheet.file!.url, safetyDataSheet.file!.name)}>
                <Download className="size-4" aria-hidden />
                {t('hazard.downloadSheet')}
              </Button>
              <Button variant="outline" asChild>
                <Link href={`/documents/${safetyDataSheet.id}`}>
                  <ExternalLink className="size-4" aria-hidden />
                  {safetyDataSheet.title}
                </Link>
              </Button>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">{t('hazard.noSheet')}</p>
          )}
          <Button variant="outline" onClick={() => inputRef.current?.click()}>
            <Upload className="size-4" aria-hidden />
            {t('hazard.uploadSheet')}
          </Button>
          <input
            ref={inputRef}
            type="file"
            accept={LINKED_DOCUMENT_ACCEPT}
            className="hidden"
            onChange={(event) => {
              void uploadSheet(event.target.files);
              event.target.value = '';
            }}
          />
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
