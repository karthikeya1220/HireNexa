import type { Response, NextFunction } from 'express';
import { supabaseAdmin, isUuid } from '../db';
import type { AuthenticatedRequest } from './authMiddleware';
import type { PlanTier } from '../utils/plan-limits';

export type WorkspaceRole = 'owner' | 'admin' | 'recruiter' | 'hiring_manager' | 'interviewer';

export interface WorkspaceContext {
  id: string;
  name: string;
  slug: string;
  plan: PlanTier;
  subscription_status: string;
  role: WorkspaceRole;
  ai_credits_used: number;
  ai_credits_reset_at: string;
}

export interface WorkspaceRequest extends AuthenticatedRequest {
  workspace?: WorkspaceContext;
}

/**
 * Resolves the active workspace for the authenticated user from:
 * 1. `X-Workspace-Id` header (validated for membership)
 * 2. `users.active_workspace_id`
 * 3. First workspace membership found for the user
 */
export const requireWorkspace = async (
  req: WorkspaceRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const uid = req.user?.uid;
    if (!uid) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const headerWorkspaceId = req.headers['x-workspace-id'];
    let targetWorkspaceId =
      typeof headerWorkspaceId === 'string' && isUuid(headerWorkspaceId)
        ? headerWorkspaceId
        : undefined;

    if (!targetWorkspaceId) {
      const { data: userRow } = await supabaseAdmin
        .from('users')
        .select('active_workspace_id')
        .eq('uid', uid)
        .maybeSingle();

      if (userRow?.active_workspace_id && isUuid(userRow.active_workspace_id)) {
        targetWorkspaceId = userRow.active_workspace_id;
      }
    }

    let memberQuery = supabaseAdmin
      .from('workspace_members')
      .select(
        'role, workspace:workspaces(id, name, slug, plan, subscription_status, ai_credits_used, ai_credits_reset_at)'
      )
      .eq('user_id', uid);

    if (targetWorkspaceId) {
      memberQuery = memberQuery.eq('workspace_id', targetWorkspaceId);
    }

    const { data: memberships, error } = await memberQuery.limit(1);
    if (error) throw error;

    const match = memberships?.[0] as unknown as
      | {
          role: WorkspaceRole;
          workspace: {
            id: string;
            name: string;
            slug: string;
            plan: PlanTier;
            subscription_status: string;
            ai_credits_used: number;
            ai_credits_reset_at: string;
          } | null;
        }
      | undefined;

    if (!match || !match.workspace) {
      return res.status(403).json({
        error: 'No active workspace found. Complete onboarding to create or join a workspace.',
        code: 'WORKSPACE_REQUIRED',
      });
    }

    req.workspace = {
      id: match.workspace.id,
      name: match.workspace.name,
      slug: match.workspace.slug,
      plan: match.workspace.plan || 'starter',
      subscription_status: match.workspace.subscription_status || 'active',
      role: match.role,
      ai_credits_used: match.workspace.ai_credits_used ?? 0,
      ai_credits_reset_at: match.workspace.ai_credits_reset_at,
    };

    return next();
  } catch (err) {
    console.error('[WORKSPACE] Error resolving workspace:', err);
    return res.status(500).json({ error: 'Failed to resolve workspace context' });
  }
};

export const requireWorkspaceRole = (allowedRoles: WorkspaceRole[]) => {
  return (req: WorkspaceRequest, res: Response, next: NextFunction) => {
    const role = req.workspace?.role;
    if (!role || !allowedRoles.includes(role)) {
      return res.status(403).json({
        error: `Insufficient workspace permissions. Required: ${allowedRoles.join(' or ')}`,
      });
    }
    return next();
  };
};
