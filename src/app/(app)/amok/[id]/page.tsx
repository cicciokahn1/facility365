import { EntityDetail } from '@/components/module/entity-detail';

export default async function AmokDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EntityDetail collection="inspections" id={id} hiddenFields={["type"]} />;
}
