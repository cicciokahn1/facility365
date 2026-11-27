import { WasteDetail } from '@/components/modules/waste-detail';

export default async function WasteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <WasteDetail id={id} />;
}
