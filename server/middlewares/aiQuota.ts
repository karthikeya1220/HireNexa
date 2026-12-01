import type { Response, NextFunction } from 'express';
import type { WorkspaceRequest } from './workspaceMiddleware';
import type { PlanTier } from '../utils/plan-limits';

const PLAN_AI_LIMITS: Record<PlanTier, { limit: number; label: string }> = {
  starter: { limit: 50, label: 'Starter' },
  growth: { limit: 500, label: 'Growth' },
  enterprise: { limit: 2500, label: 'Enterprise' },
};

// Per-user daily budget fallback (used when no workspace context is attached),
// plus DB-backed monthly workspace AI credit enforcement for SaaS tenants.
const WINDOW_MS = 24 * 60 * 60 * 1000;
const MAX_REQUESTS =
  Number(process.env.AI_DAILY_QUOTA) > 0 ? Number(process.env.AI_DAILY_QUOTA) : 50;

type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();

const pruneExpired = () => {
  const now = Date.now();
  for (const [key, bucket] of buckets) {
    if (now >= bucket.resetAt) buckets.delete(key);
  }
};

export const aiDailyQuota = async (
  req: WorkspaceRequest,
  res: Response,
  next: NextFunction
) => {
  const uid = req.user?.uid;
  if (!uid) {
    return res.status(401).json({ error: 'User not authenticated' });
  }

  // Workspace-scoped SaaS plan quota (persisted in Supabase)
  if (req.workspace) {
    try {
      const { supabaseAdmin } = await import('../db');
      const ws = req.workspace;
      const planInfo = PLAN_AI_LIMITS[ws.plan] ?? PLAN_AI_LIMITS.starter;
      const resetAt = ws.ai_credits_reset_at ? new Date(ws.ai_credits_reset_at).getTime() : 0;
      let used = ws.ai_credits_used ?? 0;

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
    } catch (err) {
      console.error('[AI_QUOTA] Workspace quota check failed, falling back to in-memory:', err);
    }
  }

  const now = Date.now();
  if (buckets.size > 10_000) pruneExpired();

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
