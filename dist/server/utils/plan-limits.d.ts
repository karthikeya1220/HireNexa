export type PlanTier = 'starter' | 'growth' | 'enterprise';
export interface PlanLimits {
    seats: number;
    activeJobs: number;
    aiCreditsPerMonth: number;
    label: string;
    monthlyPriceUsd: number;
    annualPriceUsd: number;
}
export declare const PLAN_LIMITS: Record<PlanTier, PlanLimits>;
export declare function getPlanLimits(plan?: string | null): PlanLimits;
