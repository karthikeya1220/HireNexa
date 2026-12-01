import type { Response, NextFunction } from 'express';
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
export declare const requireWorkspace: (req: WorkspaceRequest, res: Response, next: NextFunction) => Promise<void | Response<any, Record<string, any>>>;
export declare const requireWorkspaceRole: (allowedRoles: WorkspaceRole[]) => (req: WorkspaceRequest, res: Response, next: NextFunction) => void | Response<any, Record<string, any>>;
