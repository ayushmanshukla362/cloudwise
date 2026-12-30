export type IaaSTierKey = 'small' | 'medium' | 'large';

export interface IaaSTierConfig {
  key: IaaSTierKey;
  label: string;
  pricePerHour: number;
  capacityRps: number;
}

export const ABES_RATE_CARD = {
  iaas: {
    small: { key: 'small', label: 'IaaS Small', pricePerHour: 4, capacityRps: 100 },
    medium: { key: 'medium', label: 'IaaS Medium', pricePerHour: 8, capacityRps: 200 },
    large: { key: 'large', label: 'IaaS Large', pricePerHour: 16, capacityRps: 400 },
  } satisfies Record<IaaSTierKey, IaaSTierConfig>,
  reservedIaasDiscount: 0.4, // 40% discount
  paas: {
    label: 'PaaS',
    pricePerHour: 6,
    capacityRps: 150,
  },
  saas: {
    label: 'SaaS',
    pricePerUserMonth: 150,
    capacityRps: Infinity,
  },
  onPremise: {
    label: 'On-premise',
    serverCost: 240000,
    amortizationMonths: 36,
    monthlyUpkeepPerServer: 3000,
    capacityRps: 400,
  },
  storagePerGbMonth: 2, // ₹2/GB-month
  dataTransferPerGb: 5, // ₹5/GB
} as const;

export const SYSTEM_PARAMETERS = {
  targetUtilisation: 0.7, // 70%
  minInstances: 1,
  scaleUpDelayHours: 1,
  monthlyHours: 720,
  hoursPerDay: 24,
  daysPerMonth: 30, // 720 / 24
} as const;

export const APP_META = {
  name: 'CloudWise',
  problemNumber: 2,
  rollNo: process.env.STUDENT_ROLL_NO || 'YOUR_ROLL_NUMBER',
  commitHash:
    process.env.VERCEL_GIT_COMMIT_SHA ||
    process.env.GIT_COMMIT_HASH ||
    'YOUR_GIT_COMMIT_HASH',
} as const;

export interface TrafficTemplate {
  id: 'college_erp' | 'food_delivery';
  name: string;
  description: string;
  curve: number[];
}

export const TRAFFIC_TEMPLATES: Record<'college_erp' | 'food_delivery', TrafficTemplate> = {
  college_erp: {
    id: 'college_erp',
    name: 'College ERP',
    description: 'Daytime academic peak (9 AM – 4 PM) with quiet nights.',
    // Hours 0..23 (req/s)
    curve: [
      12, 10, 8, 8, 10, 15,
      25, 60, 140, 220, 260, 280,
      250, 210, 240, 230, 180, 120,
      85, 70, 55, 40, 25, 16,
    ],
  },
  food_delivery: {
    id: 'food_delivery',
    name: 'Food Delivery',
    description: 'Sharp lunch (12–2 PM) and dinner (7–10 PM) traffic spikes.',
    // Hours 0..23 (req/s)
    curve: [
      45, 25, 15, 12, 15, 20,
      35, 65, 95, 110, 140, 230,
      320, 290, 160, 110, 105, 145,
      240, 380, 420, 350, 210, 110,
    ],
  },
};
