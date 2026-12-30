import { ABES_RATE_CARD, SYSTEM_PARAMETERS } from '@/config/cloudwise';
import type {
  ElasticitySimulationResult,
  HourlySimulationPoint,
  WorkloadInput,
} from './types';

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function simulateElasticity(
  input: WorkloadInput
): ElasticitySimulationResult {
  const tierKey = input.iaasTier ?? 'medium';
  const tier = ABES_RATE_CARD.iaas[tierKey];
  const { targetUtilisation, minInstances, daysPerMonth } = SYSTEM_PARAMETERS;

  const effectiveCapacityRps = round2(tier.capacityRps * targetUtilisation);

  const requiredPerHour = input.trafficCurve.map((rps) =>
    Math.max(minInstances, Math.ceil(rps / effectiveCapacityRps))
  );
  const fixedPeakInstances = Math.max(...requiredPerHour, minInstances);

  const hourly: HourlySimulationPoint[] = [];
  const slaBreachHours: number[] = [];

  // Hour 0 starts with baseline instances needed for hour 0.
  // Any scale-up requested during hour h becomes active only at hour h + 1.
  let currentActive = requiredPerHour[0] ?? minInstances;

  for (let h = 0; h < 24; h++) {
    const rps = input.trafficCurve[h] ?? 0;
    const required = requiredPerHour[h];

    // Scale-down can happen immediately; scale-up waits 1 hour.
    if (h > 0 && required < currentActive) {
      currentActive = required;
    }

    const active = currentActive;
    const availableCapacityRps = active * tier.capacityRps;
    const slaBreach = rps > availableCapacityRps;

    if (slaBreach) {
      slaBreachHours.push(h);
    }

    hourly.push({
      hour: h,
      hourLabel: `${String(h).padStart(2, '0')}:00`,
      rps,
      requiredInstances: required,
      activeInstances: active,
      fixedPeakInstances,
      availableCapacityRps,
      slaBreach,
    });

    // If traffic required more instances during hour h, they become active in hour h + 1.
    if (required > active) {
      currentActive = required;
    }
  }

  const fixedDailyInstanceHours = fixedPeakInstances * 24;
  const elasticDailyInstanceHours = hourly.reduce(
    (sum, pt) => sum + pt.activeInstances,
    0
  );

  const fixedMonthlyCost = round2(
    fixedDailyInstanceHours * tier.pricePerHour * daysPerMonth
  );
  const elasticMonthlyCost = round2(
    elasticDailyInstanceHours * tier.pricePerHour * daysPerMonth
  );
  const moneySavedMonthly = round2(fixedMonthlyCost - elasticMonthlyCost);

  const overProvisioningWastePercent =
    fixedDailyInstanceHours > 0
      ? round2(
          ((fixedDailyInstanceHours - elasticDailyInstanceHours) /
            fixedDailyInstanceHours) *
            100
        )
      : 0;

  return {
    iaasTierUsed: tierKey,
    instanceCapacityRps: tier.capacityRps,
    effectiveCapacityRps,
    hourly,
    fixedPeakInstances,
    fixedMonthlyCost,
    elasticMonthlyCost,
    moneySavedMonthly,
    overProvisioningWastePercent,
    slaBreachHours,
    slaBreachCount: slaBreachHours.length,
    assumptions: [
      `Target utilisation is ${targetUtilisation * 100}% (${effectiveCapacityRps} effective req/s per ${tier.label} instance).`,
      `Minimum active instances is ${minInstances}.`,
      'Scale-up delay is 1 hour: new instances requested during hour H become active at hour H+1.',
      'Scale-down happens immediately at the start of an hour when demand drops.',
      `An SLA breach occurs when incoming traffic (req/s) exceeds total active raw capacity (active instances × ${tier.capacityRps} req/s).`,
      'Monthly savings are projected over 720 hours (30 identical 24-hour days).',
    ],
  };
}
