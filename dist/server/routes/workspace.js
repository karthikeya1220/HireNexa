"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const authMiddleware_1 = require("../middlewares/authMiddleware");
const workspaceMiddleware_1 = require("../middlewares/workspaceMiddleware");
const workspaceController_1 = require("../controllers/workspaceController");
const router = express_1.default.Router();
router.use(authMiddleware_1.authenticate);
// User-level workspace discovery & onboarding
router.get('/', workspaceController_1.listMyWorkspaces);
router.post('/', workspaceController_1.createWorkspace);
router.post('/switch', workspaceController_1.switchActiveWorkspace);
router.post('/invites/:token/accept', workspaceController_1.acceptWorkspaceInvite);
// Active workspace management
router.get('/current', workspaceMiddleware_1.requireWorkspace, workspaceController_1.getCurrentWorkspaceDetails);
router.patch('/current', workspaceMiddleware_1.requireWorkspace, (0, workspaceMiddleware_1.requireWorkspaceRole)(['owner', 'admin']), workspaceController_1.updateCurrentWorkspace);
router.post('/current/seed-demo', workspaceMiddleware_1.requireWorkspace, (0, workspaceMiddleware_1.requireWorkspaceRole)(['owner', 'admin']), workspaceController_1.seedDemoWorkspaceData);
router.get('/current/audit-logs', workspaceMiddleware_1.requireWorkspace, (0, workspaceMiddleware_1.requireWorkspaceRole)(['owner', 'admin']), workspaceController_1.listAuditLogs);
// Team & RBAC
router.get('/current/members', workspaceMiddleware_1.requireWorkspace, workspaceController_1.listWorkspaceMembers);
router.post('/current/invites', workspaceMiddleware_1.requireWorkspace, (0, workspaceMiddleware_1.requireWorkspaceRole)(['owner', 'admin']), workspaceController_1.inviteWorkspaceMember);
router.delete('/current/members/:memberId', workspaceMiddleware_1.requireWorkspace, (0, workspaceMiddleware_1.requireWorkspaceRole)(['owner', 'admin']), workspaceController_1.removeWorkspaceMember);
exports.default = router;
