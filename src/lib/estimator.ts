import { calculateCosts } from './costs';
import { simulateElasticity } from './elasticity';
import { getRecommendations } from './recommendations';
import type { EstimateResult, WorkloadInput } from './types';

export function runEstimate(input: WorkloadInput): EstimateResult {
  return {
    input,
    recommendations: getRecommendations(input),
    costs: calculateCosts(input),
    elasticity: simulateElasticity(input),
  };
}

export function validateWorkloadInput(
  raw: unknown
): { valid: true; data: WorkloadInput } | { valid: false; error: string } {
  if (!raw || typeof raw !== 'object') {
    return { valid: false, error: 'Request body must be a JSON object.' };
  }

  const body = raw as Record<string, unknown>;

  const users = Number(body.users);
  if (!Number.isFinite(users) || users <= 0) {
    return { valid: false, error: 'users must be a positive number.' };
  }

  const workloadType = body.workloadType;
  if (
    workloadType !== 'custom_app' &&
    workloadType !== 'existing_software' &&
    workloadType !== 'legacy_os_app'
  ) {
    return {
      valid: false,
      error:
        'workloadType must be one of: custom_app, existing_software, legacy_os_app.',
    };
  }

  if (!Array.isArray(body.trafficCurve) || body.trafficCurve.length !== 24) {
    return {
      valid: false,
      error: 'trafficCurve must be an array of exactly 24 numbers.',
    };
  }

  const trafficCurve = body.trafficCurve.map(Number);
  if (trafficCurve.some((v) => !Number.isFinite(v) || v < 0)) {
    return {
      valid: false,
      error: 'All 24 trafficCurve values must be non-negative numbers.',
    };
  }

  const storageGb = Number(body.storageGb);
  if (!Number.isFinite(storageGb) || storageGb < 0) {
    return { valid: false, error: 'storageGb must be a non-negative number.' };
  }

  const dataTransferGb = Number(body.dataTransferGb);
  if (!Number.isFinite(dataTransferGb) || dataTransferGb < 0) {
    return {
      valid: false,
      error: 'dataTransferGb must be a non-negative number.',
    };
  }

  const iaasTier = body.iaasTier ?? 'medium';
  if (iaasTier !== 'small' && iaasTier !== 'medium' && iaasTier !== 'large') {
    return {
      valid: false,
      error: 'iaasTier must be one of: small, medium, large.',
    };
  }

  const name =
    typeof body.name === 'string' && body.name.trim().length > 0
      ? body.name.trim().slice(0, 120)
      : undefined;

  return {
    valid: true,
    data: {
      name,
      users: Math.round(users),
      workloadType,
      trafficCurve,
      storageGb,
      dataTransferGb,
      osControlRequired: Boolean(body.osControlRequired),
      campusOnly: Boolean(body.campusOnly),
      iaasTier,
    },
  };
}
