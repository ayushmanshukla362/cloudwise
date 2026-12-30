'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { CostComparisonResult } from '@/lib/types';

function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function CostComparisonSection({
  costs,
}: {
  costs: CostComparisonResult;
}) {
  const chartData = costs.options.map((opt) => ({
    name: opt.name,
    Compute: opt.computeCost,
    Storage: opt.storageCost,
    Transfer: opt.transferCost,
    Total: opt.totalMonthlyCost,
    isCheapest: opt.isCheapest,
  }));

  return (
    <section
      id="costs"
      className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">
            Monthly Cost Comparison
          </h2>
          <p className="text-sm text-slate-500">
            Calculated using the ABES Cloud rate card over 720 hours/month.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-800 px-3 py-1.5 rounded-md text-sm font-medium">
          <span>Cheapest:</span>
          <strong>{costs.cheapestOptionName}</strong>
          <span>({formatInr(costs.cheapestMonthlyCost)})</span>
        </div>
      </div>

      {/* Comparison Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
              <th className="py-3 px-4 font-semibold">Hosting Option</th>
              <th className="py-3 px-4 font-semibold text-right">Compute</th>
              <th className="py-3 px-4 font-semibold text-right">Storage</th>
              <th className="py-3 px-4 font-semibold text-right">
                Data Transfer
              </th>
              <th className="py-3 px-4 font-semibold text-right">
                Total / Month
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {costs.options.map((opt) => (
              <tr
                key={opt.id}
                className={
                  opt.isCheapest
                    ? 'bg-emerald-50/70 font-medium'
                    : 'hover:bg-slate-50'
                }
              >
                <td className="py-3 px-4">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-900 font-medium">
                      {opt.name}
                    </span>
                    {opt.isCheapest && (
                      <span className="text-xs bg-emerald-600 text-white px-2 py-0.5 rounded font-semibold">
                        Cheapest
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {opt.details}
                  </div>
                </td>
                <td className="py-3 px-4 text-right text-slate-700">
                  {formatInr(opt.computeCost)}
                </td>
                <td className="py-3 px-4 text-right text-slate-700">
                  {formatInr(opt.storageCost)}
                </td>
                <td className="py-3 px-4 text-right text-slate-700">
                  {formatInr(opt.transferCost)}
                </td>
                <td className="py-3 px-4 text-right font-bold text-slate-900">
                  {formatInr(opt.totalMonthlyCost)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Bar Chart */}
      <div className="pt-2">
        <h3 className="text-sm font-semibold text-slate-700 mb-3">
          Total Monthly Cost by Option (₹)
        </h3>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 10, right: 20, left: 10, bottom: 20 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 12, fill: '#475569' }}
                interval={0}
              />
              <YAxis
                tick={{ fontSize: 12, fill: '#475569' }}
                tickFormatter={(v) => `₹${Number(v).toLocaleString('en-IN')}`}
              />
              <Tooltip
                formatter={(value) => formatInr(Number(value ?? 0))}
              />
              <Legend />
              <Bar dataKey="Total" name="Total Monthly Cost (₹)" radius={[4, 4, 0, 0]}>
                {chartData.map((entry, idx) => (
                  <Cell
                    key={`cell-${idx}`}
                    fill={entry.isCheapest ? '#059669' : '#2563eb'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}
