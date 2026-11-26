import { EntityDetail } from '@/components/module/entity-detail';

export default async function WinterCheckDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EntityDetail collection="winterchecks" id={id} />;
}
