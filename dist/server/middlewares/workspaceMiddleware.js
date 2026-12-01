"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireWorkspaceRole = exports.requireWorkspace = void 0;
const db_1 = require("../db");
/**
 * Resolves the active workspace for the authenticated user from:
 * 1. `X-Workspace-Id` header (validated for membership)
 * 2. `users.active_workspace_id`
 * 3. First workspace membership found for the user
 */
const requireWorkspace = async (req, res, next) => {
    var _a, _b;
    try {
        const uid = (_a = req.user) === null || _a === void 0 ? void 0 : _a.uid;
        if (!uid) {
            return res.status(401).json({ error: 'User not authenticated' });
        }
        const headerWorkspaceId = req.headers['x-workspace-id'];
        let targetWorkspaceId = typeof headerWorkspaceId === 'string' && (0, db_1.isUuid)(headerWorkspaceId)
            ? headerWorkspaceId
            : undefined;
        if (!targetWorkspaceId) {
            const { data: userRow } = await db_1.supabaseAdmin
                .from('users')
                .select('active_workspace_id')
                .eq('uid', uid)
                .maybeSingle();
            if ((userRow === null || userRow === void 0 ? void 0 : userRow.active_workspace_id) && (0, db_1.isUuid)(userRow.active_workspace_id)) {
                targetWorkspaceId = userRow.active_workspace_id;
            }
        }
        let memberQuery = db_1.supabaseAdmin
            .from('workspace_members')
            .select('role, workspace:workspaces(id, name, slug, plan, subscription_status, ai_credits_used, ai_credits_reset_at)')
            .eq('user_id', uid);
        if (targetWorkspaceId) {
            memberQuery = memberQuery.eq('workspace_id', targetWorkspaceId);
        }
        const { data: memberships, error } = await memberQuery.limit(1);
        if (error)
            throw error;
        const match = memberships === null || memberships === void 0 ? void 0 : memberships[0];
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
            ai_credits_used: (_b = match.workspace.ai_credits_used) !== null && _b !== void 0 ? _b : 0,
            ai_credits_reset_at: match.workspace.ai_credits_reset_at,
        };
        return next();
    }
    catch (err) {
        console.error('[WORKSPACE] Error resolving workspace:', err);
        return res.status(500).json({ error: 'Failed to resolve workspace context' });
    }
};
exports.requireWorkspace = requireWorkspace;
const requireWorkspaceRole = (allowedRoles) => {
    return (req, res, next) => {
        var _a;
        const role = (_a = req.workspace) === null || _a === void 0 ? void 0 : _a.role;
        if (!role || !allowedRoles.includes(role)) {
            return res.status(403).json({
                error: `Insufficient workspace permissions. Required: ${allowedRoles.join(' or ')}`,
            });
        }
        return next();
    };
};
exports.requireWorkspaceRole = requireWorkspaceRole;
