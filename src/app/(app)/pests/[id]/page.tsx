import { EntityDetail } from '@/components/module/entity-detail';

export default async function PestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EntityDetail collection="pests" id={id} />;
}
