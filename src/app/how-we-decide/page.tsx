import Link from 'next/link';
import { ABES_RATE_CARD, SYSTEM_PARAMETERS } from '@/config/cloudwise';

export default function HowWeDecidePage() {
  return (
    <div className="space-y-8 max-w-4xl">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">How We Decide</h1>
          <p className="text-sm text-slate-500">
            Transparent rules, rate card, and formulas used by CloudWise.
          </p>
        </div>
        <Link
          href="/"
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-md"
        >
          Back to Estimator
        </Link>
      </div>

      {/* Service Model Rules */}
      <section className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">
          1. Service Model Recommendation Rules
        </h2>
        <ul className="list-disc list-inside text-sm text-slate-700 space-y-2">
          <li>
            <strong>OS-level control required → IaaS:</strong> If your
            application needs root/OS configuration or custom kernel/system
            packages, Infrastructure as a Service is recommended.
          </li>
          <li>
            <strong>
              Existing ready-made software (no OS control) → SaaS:
            </strong>{' '}
            If you are adopting off-the-shelf software (like ERP/CRM/LMS),
            Software as a Service avoids server management.
          </li>
          <li>
            <strong>Custom application without OS control → PaaS:</strong> If
            you are building your own app and do not need OS-level control,
            Platform as a Service lets you deploy code directly.
          </li>
        </ul>
      </section>

      {/* Deployment Model Rules */}
      <section className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">
          2. Deployment Model Recommendation Rules
        </h2>
        <ul className="list-disc list-inside text-sm text-slate-700 space-y-2">
          <li>
            <strong>
              Campus-only data + high peak (&gt;250 req/s or &gt;500 users) →
              Hybrid:
            </strong>{' '}
            Sensitive data remains on campus while peak traffic bursts to the
            public cloud.
          </li>
          <li>
            <strong>Campus-only data (moderate load) → Private:</strong> Data
            and compute remain strictly inside dedicated campus infrastructure.
          </li>
          <li>
            <strong>
              Ready-made software, ≤300 users, no campus restriction → Community:
            </strong>{' '}
            Shared institutional cloud lowers costs for smaller user groups.
          </li>
          <li>
            <strong>All other workloads → Public:</strong> Elastic public cloud
            handles variable demand without upfront hardware.
          </li>
        </ul>
      </section>

      {/* ABES Cloud Rate Card */}
      <section className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">
          3. ABES Cloud Rate Card &amp; System Parameters
        </h2>
        <p className="text-sm text-slate-600">
          Target utilisation: <strong>{SYSTEM_PARAMETERS.targetUtilisation * 100}%</strong> ·
          Minimum instances: <strong>{SYSTEM_PARAMETERS.minInstances}</strong> ·
          Scale-up delay: <strong>{SYSTEM_PARAMETERS.scaleUpDelayHours} hour</strong> ·
          Monthly duration: <strong>{SYSTEM_PARAMETERS.monthlyHours} hours</strong>
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="py-2 px-3 font-semibold">Option</th>
                <th className="py-2 px-3 font-semibold">Price</th>
                <th className="py-2 px-3 font-semibold">Capacity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-700">
              <tr>
                <td className="py-2 px-3">IaaS Small</td>
                <td className="py-2 px-3">₹{ABES_RATE_CARD.iaas.small.pricePerHour}/hour</td>
                <td className="py-2 px-3">{ABES_RATE_CARD.iaas.small.capacityRps} req/s</td>
              </tr>
              <tr>
                <td className="py-2 px-3">IaaS Medium</td>
                <td className="py-2 px-3">₹{ABES_RATE_CARD.iaas.medium.pricePerHour}/hour</td>
                <td className="py-2 px-3">{ABES_RATE_CARD.iaas.medium.capacityRps} req/s</td>
              </tr>
              <tr>
                <td className="py-2 px-3">IaaS Large</td>
                <td className="py-2 px-3">₹{ABES_RATE_CARD.iaas.large.pricePerHour}/hour</td>
                <td className="py-2 px-3">{ABES_RATE_CARD.iaas.large.capacityRps} req/s</td>
              </tr>
              <tr>
                <td className="py-2 px-3">Reserved IaaS</td>
                <td className="py-2 px-3">40% discount (720 hours)</td>
                <td className="py-2 px-3">Same as IaaS</td>
              </tr>
              <tr>
                <td className="py-2 px-3">PaaS</td>
                <td className="py-2 px-3">₹{ABES_RATE_CARD.paas.pricePerHour}/hour</td>
                <td className="py-2 px-3">{ABES_RATE_CARD.paas.capacityRps} req/s</td>
              </tr>
              <tr>
                <td className="py-2 px-3">SaaS</td>
                <td className="py-2 px-3">₹{ABES_RATE_CARD.saas.pricePerUserMonth}/user/month</td>
                <td className="py-2 px-3">Unlimited</td>
              </tr>
              <tr>
                <td className="py-2 px-3">On-premise</td>
                <td className="py-2 px-3">
                  ₹2,40,000/server over 36 months + ₹3,000/month upkeep
                </td>
                <td className="py-2 px-3">{ABES_RATE_CARD.onPremise.capacityRps} req/s</td>
              </tr>
              <tr>
                <td className="py-2 px-3">Storage</td>
                <td className="py-2 px-3">₹{ABES_RATE_CARD.storagePerGbMonth}/GB-month</td>
                <td className="py-2 px-3">—</td>
              </tr>
              <tr>
                <td className="py-2 px-3">Data Transfer</td>
                <td className="py-2 px-3">₹{ABES_RATE_CARD.dataTransferPerGb}/GB</td>
                <td className="py-2 px-3">—</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Elasticity Formula */}
      <section className="bg-white border border-slate-200 rounded-lg p-5 space-y-2">
        <h2 className="text-lg font-semibold text-slate-900">
          4. Elasticity Formula
        </h2>
        <p className="text-sm text-slate-700 font-mono bg-slate-50 p-3 rounded border border-slate-200">
          Instances needed = max(1, ceil(requests_per_second / (instance_capacity × 0.70)))
        </p>
        <p className="text-sm text-slate-600">
          Because scaling up has a 1-hour delay, instances requested during hour{' '}
          <code>H</code> become active at hour <code>H+1</code>. If incoming
          traffic exceeds active raw capacity during that lag, an SLA breach is
          recorded.
        </p>
      </section>
    </div>
  );
}
