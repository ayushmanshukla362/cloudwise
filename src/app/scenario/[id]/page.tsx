import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CostComparisonSection } from '@/components/CostComparisonSection';
import { DashboardSummary } from '@/components/DashboardSummary';
import { ElasticitySection } from '@/components/ElasticitySection';
import { getScenarioById } from '@/lib/db';

async function ScenarioContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let scenario = null;
  let dbError: string | null = null;

  try {
    scenario = await getScenarioById(id);
  } catch (err) {
    dbError =
      err instanceof Error ? err.message : 'Failed to connect to database.';
  }

  if (dbError) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 space-y-3">
        <h1 className="text-lg font-semibold text-red-900">
          Database Connection Error
        </h1>
        <p className="text-sm text-red-800">{dbError}</p>
        <Link
          href="/"
          className="inline-block text-sm font-medium text-blue-600 underline"
        >
          ← Back to Estimator
        </Link>
      </div>
    );
  }

  if (!scenario) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <div className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="text-xs text-slate-500 uppercase tracking-wide">
            Saved Scenario · ID: {scenario.id}
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">
            {scenario.name}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Users: {scenario.input.users} · Storage: {scenario.input.storageGb}{' '}
            GB · Transfer: {scenario.input.dataTransferGb} GB · OS Control:{' '}
            {scenario.input.osControlRequired ? 'Yes' : 'No'} · Campus Only:{' '}
            {scenario.input.campusOnly ? 'Yes' : 'No'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/scenarios"
            className="px-3 py-2 border border-slate-300 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            All Scenarios
          </Link>
          <Link
            href="/"
            className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-sm font-medium"
          >
            New Estimate
          </Link>
        </div>
      </div>

      <DashboardSummary estimate={scenario.result} />
      <CostComparisonSection costs={scenario.result.costs} />
      <ElasticitySection elasticity={scenario.result.elasticity} />
    </div>
  );
}

export default function ScenarioDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="bg-white border border-slate-200 rounded-lg p-6 text-sm text-slate-500">
          Loading scenario...
        </div>
      }
    >
      <ScenarioContent params={params} />
    </Suspense>
  );
}
