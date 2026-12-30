'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { TRAFFIC_TEMPLATES } from '@/config/cloudwise';
import { runEstimate } from '@/lib/estimator';
import type { WorkloadInput } from '@/lib/types';
import { CostComparisonSection } from './CostComparisonSection';
import { DashboardSummary } from './DashboardSummary';
import { ElasticitySection } from './ElasticitySection';
import { WorkloadForm } from './WorkloadForm';

const DEFAULT_INPUT: WorkloadInput = {
  name: 'College ERP Baseline',
  users: 250,
  workloadType: 'custom_app',
  trafficCurve: [...TRAFFIC_TEMPLATES.college_erp.curve],
  storageGb: 100,
  dataTransferGb: 200,
  osControlRequired: false,
  campusOnly: false,
  iaasTier: 'medium',
};

export function CloudWiseClient({
  initialInput,
}: {
  initialInput?: WorkloadInput;
}) {
  const [input, setInput] = useState<WorkloadInput>(
    initialInput ?? DEFAULT_INPUT
  );
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{
    type: 'success' | 'error';
    text: string;
    scenarioId?: string;
  } | null>(null);

  const estimate = useMemo(() => runEstimate(input), [input]);

  async function handleSave() {
    setSaving(true);
    setSaveMessage(null);
    try {
      const res = await fetch('/api/scenarios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      const data = await res.json();
      if (!res.ok) {
        setSaveMessage({
          type: 'error',
          text: data.error || 'Failed to save scenario.',
        });
      } else {
        setSaveMessage({
          type: 'success',
          text: `Saved "${data.scenario.name}"!`,
          scenarioId: data.scenario.id,
        });
      }
    } catch {
      setSaveMessage({
        type: 'error',
        text: 'Network error while saving scenario.',
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Quick section jump links */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-lg px-4 py-3 text-sm">
        <div className="flex flex-wrap items-center gap-3 text-slate-600">
          <span className="font-medium text-slate-800">Jump to:</span>
          <a href="#dashboard" className="hover:text-blue-600">
            Dashboard
          </a>
          <span>·</span>
          <a href="#estimator" className="hover:text-blue-600">
            Workload Estimator
          </a>
          <span>·</span>
          <a href="#costs" className="hover:text-blue-600">
            Cost Comparison
          </a>
          <span>·</span>
          <a href="#elasticity" className="hover:text-blue-600">
            Elasticity Simulator
          </a>
        </div>
        <Link
          href="/scenarios"
          className="text-blue-600 hover:underline font-medium"
        >
          View Saved Scenarios →
        </Link>
      </div>

      {saveMessage && (
        <div
          className={`p-4 rounded-lg border text-sm flex flex-wrap items-center justify-between gap-2 ${
            saveMessage.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          <span>{saveMessage.text}</span>
          {saveMessage.scenarioId && (
            <Link
              href={`/scenario/${saveMessage.scenarioId}`}
              className="font-semibold underline hover:text-emerald-950"
            >
              Open Shareable Link (/scenario/{saveMessage.scenarioId}) →
            </Link>
          )}
        </div>
      )}

      <DashboardSummary estimate={estimate} />

      <WorkloadForm
        value={input}
        onChange={setInput}
        onSave={handleSave}
        saving={saving}
      />

      <CostComparisonSection costs={estimate.costs} />

      <ElasticitySection elasticity={estimate.elasticity} />
    </div>
  );
}
