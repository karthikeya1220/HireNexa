export type PlanTier = 'starter' | 'growth' | 'enterprise';

export interface PlanLimits {
  seats: number; // -1 means unlimited
  activeJobs: number; // -1 means unlimited
  aiCreditsPerMonth: number;
  label: string;
  monthlyPriceUsd: number;
  annualPriceUsd: number;
}

export const PLAN_LIMITS: Record<PlanTier, PlanLimits> = {
  starter: {
    seats: 1,
    activeJobs: 2,
    aiCreditsPerMonth: 50,
    label: 'Starter',
    monthlyPriceUsd: 0,
    annualPriceUsd: 0,
  },
  growth: {
    seats: 5,
    activeJobs: 15,
    aiCreditsPerMonth: 500,
    label: 'Growth',
    monthlyPriceUsd: 79,
    annualPriceUsd: 65,
  },
  enterprise: {
    seats: -1,
    activeJobs: -1,
    aiCreditsPerMonth: 2500,
    label: 'Enterprise',
    monthlyPriceUsd: 249,
    annualPriceUsd: 199,
  },
};

export function getPlanLimits(plan?: string | null): PlanLimits {
  if (plan === 'growth' || plan === 'enterprise' || plan === 'starter') {
    return PLAN_LIMITS[plan];
  }
  return PLAN_LIMITS.starter;
}
