'use client';

import {
  CheckCircle2,
  IndianRupee,
  Layers,
  Server,
  TrendingDown,
} from 'lucide-react';
import type { EstimateResult } from '@/lib/types';

function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

export function DashboardSummary({ estimate }: { estimate: EstimateResult }) {
  const { recommendations, costs, elasticity } = estimate;

  return (
    <section id="dashboard" className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-slate-900">Dashboard</h2>
        <span className="text-xs text-slate-500">
          720 hrs/month · 70% target utilisation · 1h scale-up delay
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Service Model */}
        <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium uppercase tracking-wide">
            <span>Service Model</span>
            <Layers className="w-4 h-4 text-blue-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-blue-700">
            {recommendations.serviceModel}
          </div>
          <p className="mt-2 text-xs text-slate-600 leading-relaxed">
            {recommendations.serviceReason}
          </p>
        </div>

        {/* Deployment Model */}
        <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium uppercase tracking-wide">
            <span>Deployment Model</span>
            <Server className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-indigo-700">
            {recommendations.deploymentModel}
          </div>
          <p className="mt-2 text-xs text-slate-600 leading-relaxed">
            {recommendations.deploymentReason}
          </p>
        </div>

        {/* Cheapest Option */}
        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 shadow-xs">
          <div className="flex items-center justify-between text-emerald-700 text-xs font-medium uppercase tracking-wide">
            <span>Cheapest Option</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-emerald-800">
            {formatInr(costs.cheapestMonthlyCost)}
            <span className="text-xs font-normal text-emerald-700">/mo</span>
          </div>
          <p className="mt-2 text-xs font-medium text-emerald-800">
            {costs.cheapestOptionName}
          </p>
        </div>

        {/* Elasticity Summary */}
        <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium uppercase tracking-wide">
            <span>Elasticity Savings</span>
            <TrendingDown className="w-4 h-4 text-amber-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 flex items-center gap-1">
            <IndianRupee className="w-5 h-5 text-slate-700" />
            <span>
              {elasticity.moneySavedMonthly.toLocaleString('en-IN', {
                maximumFractionDigits: 2,
              })}
            </span>
            <span className="text-xs font-normal text-slate-500">/mo</span>
          </div>
          <p className="mt-2 text-xs text-slate-600">
            Waste avoided: <strong>{elasticity.overProvisioningWastePercent}%</strong>{' '}
            · SLA breaches:{' '}
            <strong
              className={
                elasticity.slaBreachCount > 0
                  ? 'text-red-600'
                  : 'text-emerald-700'
              }
            >
              {elasticity.slaBreachCount} hr(s)
            </strong>
          </p>
        </div>
      </div>
    </section>
  );
}
