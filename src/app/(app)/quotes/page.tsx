import { ModuleList } from '@/components/module/module-list';
import { OfferWizardButton } from '@/components/modules/offer-wizard';

export default function QuotePage() {
  return (
    <div className="grid gap-4">
      <div className="flex justify-end">
        <OfferWizardButton />
      </div>
      <ModuleList collection="quotes" />
    </div>
  );
}
