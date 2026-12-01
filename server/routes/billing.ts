import express from 'express';
import { authenticate } from '../middlewares/authMiddleware';
import { requireWorkspace, requireWorkspaceRole } from '../middlewares/workspaceMiddleware';
import { createCheckoutSession, createCustomerPortalSession } from '../controllers/billingController';

const router = express.Router();

router.use(authenticate, requireWorkspace, requireWorkspaceRole(['owner', 'admin']));

router.post('/checkout', createCheckoutSession);
router.post('/portal', createCustomerPortalSession);

export default router;
