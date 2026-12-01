import express from 'express';
import { authenticate } from '../middlewares/authMiddleware';
import { requireWorkspace } from '../middlewares/workspaceMiddleware';
import {
  listInterviews,
  createInterview,
  updateInterview,
  submitInterviewScorecard,
} from '../controllers/interviewController';

const router = express.Router();

router.use(authenticate, requireWorkspace);

router.get('/', listInterviews);
router.post('/', createInterview);
router.patch('/:id', updateInterview);
router.post('/:id/scorecard', submitInterviewScorecard);

export default router;
