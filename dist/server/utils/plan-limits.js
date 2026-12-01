"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PLAN_LIMITS = void 0;
exports.getPlanLimits = getPlanLimits;
exports.PLAN_LIMITS = {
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
function getPlanLimits(plan) {
    if (plan === 'growth' || plan === 'enterprise' || plan === 'starter') {
        return exports.PLAN_LIMITS[plan];
    }
    return exports.PLAN_LIMITS.starter;
}
