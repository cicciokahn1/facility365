import { EntityDetail } from '@/components/module/entity-detail';

export default async function BudgetDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EntityDetail collection="budgets" id={id} />;
}
