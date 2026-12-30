import { ABES_RATE_CARD, SYSTEM_PARAMETERS } from '@/config/cloudwise';
import type { CostComparisonResult, CostOptionBreakdown, WorkloadInput } from './types';

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function calculateCosts(input: WorkloadInput): CostComparisonResult {
  const tierKey = input.iaasTier ?? 'medium';
  const iaasTier = ABES_RATE_CARD.iaas[tierKey];
  const { targetUtilisation, minInstances, monthlyHours, daysPerMonth } =
    SYSTEM_PARAMETERS;

  const storageCost = round2(input.storageGb * ABES_RATE_CARD.storagePerGbMonth);
  const transferCost = round2(input.dataTransferGb * ABES_RATE_CARD.dataTransferPerGb);

  // 1. On-demand IaaS (hourly elastic demand over 24h * 30 days = 720h)
  const iaasEffectiveCap = iaasTier.capacityRps * targetUtilisation;
  const iaasHourlyInstances = input.trafficCurve.map((rps) =>
    Math.max(minInstances, Math.ceil(rps / iaasEffectiveCap))
  );
  const iaasDailyCompute = iaasHourlyInstances.reduce(
    (sum, count) => sum + count * iaasTier.pricePerHour,
    0
  );
  const onDemandIaasCompute = round2(iaasDailyCompute * daysPerMonth);

  // 2. Reserved IaaS (40% discount, charged for all 720 hours at peak instances)
  const peakIaasInstances = Math.max(...iaasHourlyInstances, minInstances);
  const reservedHourlyRate =
    iaasTier.pricePerHour * (1 - ABES_RATE_CARD.reservedIaasDiscount);
  const reservedIaasCompute = round2(
    peakIaasInstances * reservedHourlyRate * monthlyHours
  );

  // 3. PaaS (₹6/hour, 150 req/s)
  const paasEffectiveCap = ABES_RATE_CARD.paas.capacityRps * targetUtilisation;
  const paasHourlyInstances = input.trafficCurve.map((rps) =>
    Math.max(minInstances, Math.ceil(rps / paasEffectiveCap))
  );
  const paasDailyCompute = paasHourlyInstances.reduce(
    (sum, count) => sum + count * ABES_RATE_CARD.paas.pricePerHour,
    0
  );
  const paasCompute = round2(paasDailyCompute * daysPerMonth);

  // 4. SaaS (₹150/user/month, unlimited capacity)
  const saasCompute = round2(input.users * ABES_RATE_CARD.saas.pricePerUserMonth);

  // 5. On-premise (₹2,40,000 / 36 months + ₹3,000/month upkeep per server, 400 req/s)
  const peakRps = Math.max(...input.trafficCurve, 0);
  const onPremEffectiveCap =
    ABES_RATE_CARD.onPremise.capacityRps * targetUtilisation;
  const onPremServers = Math.max(
    minInstances,
    Math.ceil(peakRps / onPremEffectiveCap)
  );
  const amortisedPerServer =
    ABES_RATE_CARD.onPremise.serverCost /
    ABES_RATE_CARD.onPremise.amortizationMonths;
  const onPremMonthlyPerServer =
    amortisedPerServer + ABES_RATE_CARD.onPremise.monthlyUpkeepPerServer;
  const onPremCompute = round2(onPremServers * onPremMonthlyPerServer);

  const rawOptions: Omit<CostOptionBreakdown, 'isCheapest'>[] = [
    {
      id: 'on_demand_iaas',
      name: `On-Demand ${iaasTier.label}`,
      computeCost: onDemandIaasCompute,
      storageCost,
      transferCost,
      totalMonthlyCost: round2(onDemandIaasCompute + storageCost + transferCost),
      details: `${iaasTier.label} (₹${iaasTier.pricePerHour}/hr, ${iaasTier.capacityRps} req/s) scaled hourly over 30 days.`,
    },
    {
      id: 'reserved_iaas',
      name: `Reserved ${iaasTier.label}`,
      computeCost: reservedIaasCompute,
      storageCost,
      transferCost,
      totalMonthlyCost: round2(reservedIaasCompute + storageCost + transferCost),
      details: `${peakIaasInstances} peak instance(s) × 720 hrs with 40% reserved discount.`,
    },
    {
      id: 'paas',
      name: 'PaaS',
      computeCost: paasCompute,
      storageCost,
      transferCost,
      totalMonthlyCost: round2(paasCompute + storageCost + transferCost),
      details: `₹${ABES_RATE_CARD.paas.pricePerHour}/hr (${ABES_RATE_CARD.paas.capacityRps} req/s) scaled hourly over 30 days.`,
    },
    {
      id: 'saas',
      name: 'SaaS',
      computeCost: saasCompute,
      storageCost,
      transferCost,
      totalMonthlyCost: round2(saasCompute + storageCost + transferCost),
      details: `${input.users} users × ₹${ABES_RATE_CARD.saas.pricePerUserMonth}/user/month (unlimited capacity).`,
    },
    {
      id: 'on_premise',
      name: 'On-Premise',
      computeCost: onPremCompute,
      storageCost,
      transferCost,
      totalMonthlyCost: round2(onPremCompute + storageCost + transferCost),
      details: `${onPremServers} server(s) × (₹6,666.67 amortised + ₹3,000 upkeep/mo).`,
    },
  ];

  let cheapest = rawOptions[0];
  for (const opt of rawOptions) {
    if (opt.totalMonthlyCost < cheapest.totalMonthlyCost) {
      cheapest = opt;
    }
  }

  const options: CostOptionBreakdown[] = rawOptions.map((opt) => ({
    ...opt,
    isCheapest: opt.id === cheapest.id,
  }));

  return {
    iaasTierUsed: tierKey,
    options,
    cheapestOptionId: cheapest.id,
    cheapestOptionName: cheapest.name,
    cheapestMonthlyCost: cheapest.totalMonthlyCost,
  };
}
