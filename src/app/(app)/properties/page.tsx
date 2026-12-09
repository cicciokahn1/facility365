import { ModuleList } from '@/components/module/module-list';
import { PropertyTemplateDialog } from '@/components/modules/property-template-dialog';
import { PropertyImportDialog } from '@/components/modules/property-import-dialog';

export default function PropertyPage() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end gap-2">
        <PropertyTemplateDialog />
        <PropertyImportDialog />
      </div>
      <ModuleList collection="properties" />
    </div>
  );
}
