import type { IaaSTierKey } from '@/config/cloudwise';

export type WorkloadType =
  | 'custom_app'
  | 'existing_software'
  | 'legacy_os_app';

export type ServiceModel = 'IaaS' | 'PaaS' | 'SaaS';
export type DeploymentModel = 'Public' | 'Private' | 'Hybrid' | 'Community';

export interface WorkloadInput {
  name?: string;
  users: number;
  workloadType: WorkloadType;
  trafficCurve: number[]; // 24 hourly req/s values
  storageGb: number;
  dataTransferGb: number;
  osControlRequired: boolean;
  campusOnly: boolean;
  iaasTier?: IaaSTierKey;
}

export interface RecommendationResult {
  serviceModel: ServiceModel;
  serviceReason: string;
  deploymentModel: DeploymentModel;
  deploymentReason: string;
}

export interface CostOptionBreakdown {
  id: 'on_demand_iaas' | 'reserved_iaas' | 'paas' | 'saas' | 'on_premise';
  name: string;
  computeCost: number;
  storageCost: number;
  transferCost: number;
  totalMonthlyCost: number;
  isCheapest: boolean;
  details: string;
}

export interface CostComparisonResult {
  iaasTierUsed: IaaSTierKey;
  options: CostOptionBreakdown[];
  cheapestOptionId: CostOptionBreakdown['id'];
  cheapestOptionName: string;
  cheapestMonthlyCost: number;
}

export interface HourlySimulationPoint {
  hour: number;
  hourLabel: string;
  rps: number;
  requiredInstances: number;
  activeInstances: number;
  fixedPeakInstances: number;
  availableCapacityRps: number;
  slaBreach: boolean;
}

export interface ElasticitySimulationResult {
  iaasTierUsed: IaaSTierKey;
  instanceCapacityRps: number;
  effectiveCapacityRps: number;
  hourly: HourlySimulationPoint[];
  fixedPeakInstances: number;
  fixedMonthlyCost: number;
  elasticMonthlyCost: number;
  moneySavedMonthly: number;
  overProvisioningWastePercent: number;
  slaBreachHours: number[];
  slaBreachCount: number;
  assumptions: string[];
}

export interface EstimateResult {
  input: WorkloadInput;
  recommendations: RecommendationResult;
  costs: CostComparisonResult;
  elasticity: ElasticitySimulationResult;
}

export interface SavedScenario {
  id: string;
  name: string;
  input: WorkloadInput;
  result: EstimateResult;
  createdAt: string;
}
