"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.aiDailyQuota = void 0;
const PLAN_AI_LIMITS = {
    starter: { limit: 50, label: 'Starter' },
    growth: { limit: 500, label: 'Growth' },
    enterprise: { limit: 2500, label: 'Enterprise' },
};
// Per-user daily budget fallback (used when no workspace context is attached),
// plus DB-backed monthly workspace AI credit enforcement for SaaS tenants.
const WINDOW_MS = 24 * 60 * 60 * 1000;
const MAX_REQUESTS = Number(process.env.AI_DAILY_QUOTA) > 0 ? Number(process.env.AI_DAILY_QUOTA) : 50;
const buckets = new Map();
const pruneExpired = () => {
    const now = Date.now();
    for (const [key, bucket] of buckets) {
        if (now >= bucket.resetAt)
            buckets.delete(key);
    }
};
const aiDailyQuota = async (req, res, next) => {
    var _a, _b, _c;
    const uid = (_a = req.user) === null || _a === void 0 ? void 0 : _a.uid;
    if (!uid) {
        return res.status(401).json({ error: 'User not authenticated' });
    }
    // Workspace-scoped SaaS plan quota (persisted in Supabase)
    if (req.workspace) {
        try {
            const { supabaseAdmin } = await Promise.resolve().then(() => __importStar(require('../db')));
            const ws = req.workspace;
            const planInfo = (_b = PLAN_AI_LIMITS[ws.plan]) !== null && _b !== void 0 ? _b : PLAN_AI_LIMITS.starter;
            const resetAt = ws.ai_credits_reset_at ? new Date(ws.ai_credits_reset_at).getTime() : 0;
            let used = (_c = ws.ai_credits_used) !== null && _c !== void 0 ? _c : 0;
            // Reset monthly counter if period rolled over
            if (resetAt && Date.now() >= resetAt) {
                const nextReset = new Date();
                nextReset.setUTCMonth(nextReset.getUTCMonth() + 1, 1);
                nextReset.setUTCHours(0, 0, 0, 0);
                await supabaseAdmin
                    .from('workspaces')
                    .update({ ai_credits_used: 0, ai_credits_reset_at: nextReset.toISOString() })
                    .eq('id', ws.id);
                used = 0;
            }
            if (used >= planInfo.limit) {
                return res.status(402).json({
                    error: `Monthly AI credit limit (${planInfo.limit}) reached on the ${planInfo.label} plan. Upgrade in Settings -> Billing to continue.`,
                    code: 'PLAN_LIMIT_REACHED',
                });
            }
            await supabaseAdmin
                .from('workspaces')
                .update({ ai_credits_used: used + 1 })
                .eq('id', ws.id);
            res.setHeader('X-AI-Quota-Remaining', String(planInfo.limit - (used + 1)));
            return next();
        }
        catch (err) {
            console.error('[AI_QUOTA] Workspace quota check failed, falling back to in-memory:', err);
        }
    }
    const now = Date.now();
    if (buckets.size > 10000)
        pruneExpired();
    let bucket = buckets.get(uid);
    if (!bucket || now >= bucket.resetAt) {
        bucket = { count: 0, resetAt: now + WINDOW_MS };
        buckets.set(uid, bucket);
    }
    if (bucket.count >= MAX_REQUESTS) {
        const secondsLeft = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
        res.setHeader('Retry-After', String(secondsLeft));
        return res.status(429).json({
            error: `Daily AI analysis limit of ${MAX_REQUESTS} reached. Try again in about ${Math.ceil(secondsLeft / 60)} minutes.`,
        });
    }
    bucket.count += 1;
    res.setHeader('X-AI-Quota-Remaining', String(MAX_REQUESTS - bucket.count));
    return next();
};
exports.aiDailyQuota = aiDailyQuota;
