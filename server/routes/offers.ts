import express from 'express';
import { authenticate } from '../middlewares/authMiddleware';
import { requireWorkspace, requireWorkspaceRole } from '../middlewares/workspaceMiddleware';
import { listOffers, createOffer, updateOffer, sendOffer } from '../controllers/offerController';

const router = express.Router();

router.use(authenticate, requireWorkspace);

router.get('/', listOffers);
router.post('/', requireWorkspaceRole(['owner', 'admin', 'recruiter']), createOffer);
router.patch('/:id', requireWorkspaceRole(['owner', 'admin', 'recruiter', 'hiring_manager']), updateOffer);
router.post('/:id/send', requireWorkspaceRole(['owner', 'admin', 'recruiter']), sendOffer);

export default router;
