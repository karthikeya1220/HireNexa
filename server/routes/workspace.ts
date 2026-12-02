import express from 'express';
import { authenticate } from '../middlewares/authMiddleware';
import { requireWorkspace, requireWorkspaceRole } from '../middlewares/workspaceMiddleware';
import {
  listMyWorkspaces,
  createWorkspace,
  switchActiveWorkspace,
  getCurrentWorkspaceDetails,
  updateCurrentWorkspace,
  listWorkspaceMembers,
  inviteWorkspaceMember,
  acceptWorkspaceInvite,
  removeWorkspaceMember,
  seedDemoWorkspaceData,
  listAuditLogs,
} from '../controllers/workspaceController';

const router = express.Router();

router.use(authenticate);

// User-level workspace discovery & onboarding
router.get('/', listMyWorkspaces);
router.post('/', createWorkspace);
router.post('/switch', switchActiveWorkspace);
router.post('/invites/:token/accept', acceptWorkspaceInvite);

// Active workspace management
router.get('/current', requireWorkspace, getCurrentWorkspaceDetails);
router.patch('/current', requireWorkspace, requireWorkspaceRole(['owner', 'admin']), updateCurrentWorkspace);
router.post('/current/seed-demo', requireWorkspace, requireWorkspaceRole(['owner', 'admin']), seedDemoWorkspaceData);
router.get('/current/audit-logs', requireWorkspace, requireWorkspaceRole(['owner', 'admin']), listAuditLogs);

// Team & RBAC
router.get('/current/members', requireWorkspace, listWorkspaceMembers);
router.post('/current/invites', requireWorkspace, requireWorkspaceRole(['owner', 'admin']), inviteWorkspaceMember);
router.delete('/current/members/:memberId', requireWorkspace, requireWorkspaceRole(['owner', 'admin']), removeWorkspaceMember);

export default router;
