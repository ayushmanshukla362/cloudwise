'use client';

import { ABES_RATE_CARD, TRAFFIC_TEMPLATES } from '@/config/cloudwise';
import type { WorkloadInput, WorkloadType } from '@/lib/types';

interface WorkloadFormProps {
  value: WorkloadInput;
  onChange: (next: WorkloadInput) => void;
  onSave: () => void;
  saving: boolean;
}

export function WorkloadForm({
  value,
  onChange,
  onSave,
  saving,
}: WorkloadFormProps) {
  function applyTemplate(templateKey: 'college_erp' | 'food_delivery') {
    const tpl = TRAFFIC_TEMPLATES[templateKey];
    onChange({
      ...value,
      trafficCurve: [...tpl.curve],
    });
  }

  function updateHourTraffic(hourIndex: number, rawVal: string) {
    const num = Math.max(0, Number(rawVal) || 0);
    const nextCurve = [...value.trafficCurve];
    nextCurve[hourIndex] = num;
    onChange({ ...value, trafficCurve: nextCurve });
  }

  return (
    <section
      id="estimator"
      className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">
            Workload Estimator
          </h2>
          <p className="text-sm text-slate-500">
            Enter your workload details and 24-hour traffic curve (req/s).
          </p>
        </div>

        <button
          type="button"
          onClick={onSave}
          disabled={saving}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-sm font-medium rounded-md transition-colors cursor-pointer"
        >
          {saving ? 'Saving to Neon...' : 'Save Scenario'}
        </button>
      </div>

      {/* Basic Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Scenario Name (optional)
          </label>
          <input
            type="text"
            value={value.name ?? ''}
            onChange={(e) => onChange({ ...value, name: e.target.value })}
            placeholder="e.g. College ERP Baseline"
            className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Number of Users
          </label>
          <input
            type="number"
            min={1}
            value={value.users}
            onChange={(e) =>
              onChange({
                ...value,
                users: Math.max(1, Number(e.target.value) || 1),
              })
            }
            className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Workload Type
          </label>
          <select
            value={value.workloadType}
            onChange={(e) =>
              onChange({
                ...value,
                workloadType: e.target.value as WorkloadType,
              })
            }
            className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="custom_app">Custom Application</option>
            <option value="existing_software">
              Existing Ready-Made Software
            </option>
            <option value="legacy_os_app">
              Legacy / System Application
            </option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Storage Required (GB)
          </label>
          <input
            type="number"
            min={0}
            value={value.storageGb}
            onChange={(e) =>
              onChange({
                ...value,
                storageGb: Math.max(0, Number(e.target.value) || 0),
              })
            }
            className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Monthly Data Transfer Out (GB)
          </label>
          <input
            type="number"
            min={0}
            value={value.dataTransferGb}
            onChange={(e) =>
              onChange({
                ...value,
                dataTransferGb: Math.max(0, Number(e.target.value) || 0),
              })
            }
            className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            IaaS Instance Size (for IaaS &amp; Elasticity)
          </label>
          <select
            value={value.iaasTier ?? 'medium'}
            onChange={(e) =>
              onChange({
                ...value,
                iaasTier: e.target.value as 'small' | 'medium' | 'large',
              })
            }
            className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {Object.values(ABES_RATE_CARD.iaas).map((tier) => (
              <option key={tier.key} value={tier.key}>
                {tier.label} — ₹{tier.pricePerHour}/hr ({tier.capacityRps} req/s)
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Checkboxes */}
      <div className="flex flex-wrap gap-6 pt-1">
        <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={value.osControlRequired}
            onChange={(e) =>
              onChange({ ...value, osControlRequired: e.target.checked })
            }
            className="w-4 h-4 text-blue-600 rounded border-slate-300"
          />
          <span>OS-level control is required</span>
        </label>

        <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={value.campusOnly}
            onChange={(e) =>
              onChange({ ...value, campusOnly: e.target.checked })
            }
            className="w-4 h-4 text-blue-600 rounded border-slate-300"
          />
          <span>Data must stay on campus</span>
        </label>
      </div>

      {/* 24-Hour Traffic Curve */}
      <div className="space-y-3 border-t border-slate-200 pt-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-800">
              24-Hour Traffic Curve (Requests per Second)
            </h3>
            <p className="text-xs text-slate-500">
              Load a template or manually edit any hourly value.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => applyTemplate('college_erp')}
              className="px-3 py-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-800 rounded border border-slate-300 cursor-pointer"
            >
              Template: College ERP
            </button>
            <button
              type="button"
              onClick={() => applyTemplate('food_delivery')}
              className="px-3 py-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-800 rounded border border-slate-300 cursor-pointer"
            >
              Template: Food Delivery
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-12 gap-2">
          {value.trafficCurve.map((rps, idx) => (
            <div key={idx} className="flex flex-col">
              <label className="text-[11px] font-medium text-slate-500 mb-0.5">
                {String(idx).padStart(2, '0')}:00
              </label>
              <input
                type="number"
                min={0}
                value={rps}
                onChange={(e) => updateHourTraffic(idx, e.target.value)}
                className="w-full px-2 py-1 text-xs border border-slate-300 rounded text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
