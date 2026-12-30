'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { SavedScenario } from '@/lib/types';

function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function SavedScenariosPage() {
  const [scenarios, setScenarios] = useState<SavedScenario[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [compareA, setCompareA] = useState<string>('');
  const [compareB, setCompareB] = useState<string>('');

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/scenarios');
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || 'Failed to load scenarios.');
        } else {
          const list: SavedScenario[] = data.scenarios ?? [];
          setScenarios(list);
          if (list.length >= 1) setCompareA(list[0].id);
          if (list.length >= 2) setCompareB(list[1].id);
        }
      } catch {
        setError('Network error while loading scenarios.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const scenarioA = scenarios.find((s) => s.id === compareA);
  const scenarioB = scenarios.find((s) => s.id === compareB);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Saved Scenarios</h1>
          <p className="text-sm text-slate-500">
            Persisted in Neon PostgreSQL. Open any scenario or compare two side
            by side.
          </p>
        </div>
        <Link
          href="/"
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-md w-fit"
        >
          + New Estimate
        </Link>
      </div>

      {loading && (
        <div className="bg-white border border-slate-200 rounded-lg p-6 text-sm text-slate-500">
          Loading saved scenarios from Neon PostgreSQL...
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-800">
          <strong>Database Note:</strong> {error}
        </div>
      )}

      {!loading && !error && scenarios.length === 0 && (
        <div className="bg-white border border-slate-200 rounded-lg p-6 text-sm text-slate-600">
          No scenarios saved yet. Go to the{' '}
          <Link href="/" className="text-blue-600 underline">
            Workload Estimator
          </Link>{' '}
          and click <strong>Save Scenario</strong>.
        </div>
      )}

      {scenarios.length > 0 && (
        <section className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-700">
                  <th className="py-3 px-4 font-semibold">Scenario Name</th>
                  <th className="py-3 px-4 font-semibold">Users</th>
                  <th className="py-3 px-4 font-semibold">Recommendation</th>
                  <th className="py-3 px-4 font-semibold">Cheapest Option</th>
                  <th className="py-3 px-4 font-semibold text-right">
                    Monthly Cost
                  </th>
                  <th className="py-3 px-4 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {scenarios.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-medium text-slate-900">
                      {s.name}
                      <div className="text-xs text-slate-400">
                        ID: {s.id} ·{' '}
                        {new Date(s.createdAt).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-700">
                      {s.input.users}
                    </td>
                    <td className="py-3 px-4 text-slate-700">
                      {s.result.recommendations.serviceModel} /{' '}
                      {s.result.recommendations.deploymentModel}
                    </td>
                    <td className="py-3 px-4 text-slate-700">
                      {s.result.costs.cheapestOptionName}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-emerald-700">
                      {formatInr(s.result.costs.cheapestMonthlyCost)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Link
                        href={`/scenario/${s.id}`}
                        className="text-blue-600 hover:underline font-medium"
                      >
                        Open →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Side-by-side comparison */}
      {scenarios.length >= 2 && (
        <section className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">
            Compare Two Scenarios Side by Side
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">
                Scenario A
              </label>
              <select
                value={compareA}
                onChange={(e) => setCompareA(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm bg-white"
              >
                {scenarios.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.id})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">
                Scenario B
              </label>
              <select
                value={compareB}
                onChange={(e) => setCompareB(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm bg-white"
              >
                {scenarios.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.id})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {scenarioA && scenarioB && (
            <div className="overflow-x-auto pt-2">
              <table className="w-full text-sm text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50">
                    <th className="py-2.5 px-4 font-semibold text-slate-700">
                      Metric
                    </th>
                    <th className="py-2.5 px-4 font-semibold text-slate-900">
                      {scenarioA.name}
                    </th>
                    <th className="py-2.5 px-4 font-semibold text-slate-900">
                      {scenarioB.name}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="py-2.5 px-4 text-slate-600">Users</td>
                    <td className="py-2.5 px-4">{scenarioA.input.users}</td>
                    <td className="py-2.5 px-4">{scenarioB.input.users}</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4 text-slate-600">
                      Service / Deployment
                    </td>
                    <td className="py-2.5 px-4">
                      {scenarioA.result.recommendations.serviceModel} /{' '}
                      {scenarioA.result.recommendations.deploymentModel}
                    </td>
                    <td className="py-2.5 px-4">
                      {scenarioB.result.recommendations.serviceModel} /{' '}
                      {scenarioB.result.recommendations.deploymentModel}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4 text-slate-600">
                      Cheapest Option
                    </td>
                    <td className="py-2.5 px-4 font-medium text-emerald-700">
                      {scenarioA.result.costs.cheapestOptionName} (
                      {formatInr(scenarioA.result.costs.cheapestMonthlyCost)})
                    </td>
                    <td className="py-2.5 px-4 font-medium text-emerald-700">
                      {scenarioB.result.costs.cheapestOptionName} (
                      {formatInr(scenarioB.result.costs.cheapestMonthlyCost)})
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4 text-slate-600">
                      Fixed Peak Instances
                    </td>
                    <td className="py-2.5 px-4">
                      {scenarioA.result.elasticity.fixedPeakInstances}
                    </td>
                    <td className="py-2.5 px-4">
                      {scenarioB.result.elasticity.fixedPeakInstances}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4 text-slate-600">
                      Over-Provisioning Waste
                    </td>
                    <td className="py-2.5 px-4">
                      {scenarioA.result.elasticity.overProvisioningWastePercent}
                      %
                    </td>
                    <td className="py-2.5 px-4">
                      {scenarioB.result.elasticity.overProvisioningWastePercent}
                      %
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4 text-slate-600">
                      Elasticity Savings / mo
                    </td>
                    <td className="py-2.5 px-4">
                      {formatInr(scenarioA.result.elasticity.moneySavedMonthly)}
                    </td>
                    <td className="py-2.5 px-4">
                      {formatInr(scenarioB.result.elasticity.moneySavedMonthly)}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4 text-slate-600">
                      SLA Breach Hours
                    </td>
                    <td className="py-2.5 px-4">
                      {scenarioA.result.elasticity.slaBreachCount} hr(s)
                    </td>
                    <td className="py-2.5 px-4">
                      {scenarioB.result.elasticity.slaBreachCount} hr(s)
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
