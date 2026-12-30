'use client';

import {
  AlertTriangle,
  CheckCircle2,
  Gauge,
  IndianRupee,
  Server,
} from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ElasticitySimulationResult } from '@/lib/types';

export function ElasticitySection({
  elasticity,
}: {
  elasticity: ElasticitySimulationResult;
}) {
  return (
    <section
      id="elasticity"
      className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs space-y-6"
    >
      <div>
        <h2 className="text-xl font-semibold text-slate-900">
          24-Hour Elasticity Simulator
        </h2>
        <p className="text-sm text-slate-500">
          Simulates auto-scaling with a 1-hour scale-up delay against fixed peak
          provisioning ({elasticity.instanceCapacityRps} req/s raw,{' '}
          {elasticity.effectiveCapacityRps} req/s at 70% target utilisation).
        </p>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="border border-slate-200 rounded-lg p-4 bg-slate-50">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 uppercase">
            <span>Fixed Peak Instances</span>
            <Server className="w-4 h-4 text-slate-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {elasticity.fixedPeakInstances}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Provisioned for 24h peak
          </p>
        </div>

        <div className="border border-slate-200 rounded-lg p-4 bg-slate-50">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 uppercase">
            <span>Over-Provisioning Waste</span>
            <Gauge className="w-4 h-4 text-amber-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-amber-700">
            {elasticity.overProvisioningWastePercent}%
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Idle capacity under fixed peak
          </p>
        </div>

        <div className="border border-slate-200 rounded-lg p-4 bg-slate-50">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 uppercase">
            <span>Money Saved / Month</span>
            <IndianRupee className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-emerald-700">
            ₹
            {elasticity.moneySavedMonthly.toLocaleString('en-IN', {
              maximumFractionDigits: 2,
            })}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Fixed ₹{elasticity.fixedMonthlyCost.toLocaleString('en-IN')} vs
            Elastic ₹{elasticity.elasticMonthlyCost.toLocaleString('en-IN')}
          </p>
        </div>

        <div
          className={`border rounded-lg p-4 ${
            elasticity.slaBreachCount > 0
              ? 'border-red-200 bg-red-50'
              : 'border-emerald-200 bg-emerald-50'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-medium uppercase">
            <span
              className={
                elasticity.slaBreachCount > 0
                  ? 'text-red-700'
                  : 'text-emerald-700'
              }
            >
              SLA Breaches
            </span>
            {elasticity.slaBreachCount > 0 ? (
              <AlertTriangle className="w-4 h-4 text-red-600" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            )}
          </div>
          <div
            className={`mt-2 text-2xl font-bold ${
              elasticity.slaBreachCount > 0
                ? 'text-red-700'
                : 'text-emerald-700'
            }`}
          >
            {elasticity.slaBreachCount} hr(s)
          </div>
          <p className="mt-1 text-xs text-slate-600">
            {elasticity.slaBreachCount > 0
              ? `Hours: ${elasticity.slaBreachHours
                  .map((h) => `${String(h).padStart(2, '0')}:00`)
                  .join(', ')}`
              : 'Traffic stayed within active capacity'}
          </p>
        </div>
      </div>

      {/* Chart 1: Instances Required vs Active vs Fixed */}
      <div>
        <h3 className="text-sm font-semibold text-slate-700 mb-3">
          Instances Required vs Active Instances (with 1-Hour Scale-Up Delay)
        </h3>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={elasticity.hourly}
              margin={{ top: 10, right: 20, left: 0, bottom: 10 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="hourLabel"
                tick={{ fontSize: 11, fill: '#475569' }}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 12, fill: '#475569' }}
              />
              <Tooltip />
              <Legend />
              <Line
                type="stepAfter"
                dataKey="requiredInstances"
                name="Required Instances"
                stroke="#2563eb"
                strokeWidth={2}
                dot={{ r: 3 }}
              />
              <Line
                type="stepAfter"
                dataKey="activeInstances"
                name="Active Instances (1h delay)"
                stroke="#059669"
                strokeWidth={2}
                dot={{ r: 3 }}
              />
              <Line
                type="monotone"
                dataKey="fixedPeakInstances"
                name="Fixed Peak Instances"
                stroke="#94a3b8"
                strokeDasharray="5 5"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Chart 2: Traffic vs Available Capacity */}
      <div>
        <h3 className="text-sm font-semibold text-slate-700 mb-3">
          Incoming Traffic vs Available Capacity (req/s)
        </h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={elasticity.hourly}
              margin={{ top: 10, right: 20, left: 0, bottom: 10 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="hourLabel"
                tick={{ fontSize: 11, fill: '#475569' }}
              />
              <YAxis tick={{ fontSize: 12, fill: '#475569' }} />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="rps"
                name="Incoming Traffic (req/s)"
                stroke="#dc2626"
                strokeWidth={2}
                dot={{ r: 3 }}
              />
              <Line
                type="stepAfter"
                dataKey="availableCapacityRps"
                name="Available Capacity (req/s)"
                stroke="#0284c7"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* SLA Breach Table (if any) */}
      {elasticity.slaBreachCount > 0 && (
        <div className="border border-red-200 bg-red-50 rounded-md p-4">
          <h4 className="text-sm font-semibold text-red-800 mb-2">
            SLA Breach Details (Traffic &gt; Available Capacity)
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-red-200 text-red-800">
                  <th className="py-1.5 pr-4">Hour</th>
                  <th className="py-1.5 pr-4">Incoming Traffic</th>
                  <th className="py-1.5 pr-4">Available Capacity</th>
                  <th className="py-1.5 pr-4">Active Instances</th>
                  <th className="py-1.5">Required Instances</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-red-200 text-red-900">
                {elasticity.hourly
                  .filter((h) => h.slaBreach)
                  .map((h) => (
                    <tr key={h.hour}>
                      <td className="py-1.5 pr-4 font-medium">{h.hourLabel}</td>
                      <td className="py-1.5 pr-4">{h.rps} req/s</td>
                      <td className="py-1.5 pr-4">
                        {h.availableCapacityRps} req/s
                      </td>
                      <td className="py-1.5 pr-4">{h.activeInstances}</td>
                      <td className="py-1.5">{h.requiredInstances}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Assumptions */}
      <div className="bg-slate-50 border border-slate-200 rounded-md p-4">
        <h4 className="text-sm font-semibold text-slate-800 mb-2">
          Scaling Simulation Assumptions
        </h4>
        <ul className="list-disc list-inside text-xs text-slate-600 space-y-1">
          {elasticity.assumptions.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
