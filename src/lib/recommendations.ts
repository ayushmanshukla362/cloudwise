import type {
  DeploymentModel,
  RecommendationResult,
  ServiceModel,
  WorkloadInput,
} from './types';

export function getRecommendations(input: WorkloadInput): RecommendationResult {
  let serviceModel: ServiceModel;
  let serviceReason: string;

  if (input.osControlRequired) {
    serviceModel = 'IaaS';
    serviceReason =
      'OS-level control is required, so Infrastructure as a Service (IaaS) is needed for full virtual machine and operating system access.';
  } else if (input.workloadType === 'existing_software') {
    serviceModel = 'SaaS';
    serviceReason =
      'Your workload uses existing ready-made software without needing OS-level control, making Software as a Service (SaaS) the simplest fit.';
  } else {
    serviceModel = 'PaaS';
    serviceReason =
      'You are running a custom application without needing OS-level control, so Platform as a Service (PaaS) handles runtime and scaling for you.';
  }

  const peakRps = Math.max(...input.trafficCurve, 0);
  let deploymentModel: DeploymentModel;
  let deploymentReason: string;

  if (input.campusOnly && (peakRps > 250 || input.users > 500)) {
    deploymentModel = 'Hybrid';
    deploymentReason =
      'Data must stay on campus, while high peak traffic (>250 req/s or >500 users) benefits from bursting stateless workloads to the public cloud.';
  } else if (input.campusOnly) {
    deploymentModel = 'Private';
    deploymentReason =
      'Data must stay strictly on campus, so a Private deployment keeps all storage and compute inside dedicated campus infrastructure.';
  } else if (input.workloadType === 'existing_software' && input.users <= 300) {
    deploymentModel = 'Community';
    deploymentReason =
      'Ready-made software for up to 300 users without campus-only restrictions fits a shared Community cloud across partner institutions.';
  } else {
    deploymentModel = 'Public';
    deploymentReason =
      'No campus-only data restriction and variable user demand are best served by an elastic Public cloud.';
  }

  return {
    serviceModel,
    serviceReason,
    deploymentModel,
    deploymentReason,
  };
}
