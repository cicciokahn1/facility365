import { EntityDetail } from '@/components/module/entity-detail';

export default async function DetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EntityDetail collection="meterreadings" id={id} />;
}
