import express from 'express';
import rateLimit from 'express-rate-limit';
import { getPublicJobDetails, submitPublicCandidate, getPublicCareersBySlug } from '../controllers/portalController';
import { getPublicOfferByToken, respondToPublicOffer } from '../controllers/offerController';

const router = express.Router();

const publicApplyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
});

// Public routes for candidates (no authentication required)
router.get('/careers/:slug', getPublicCareersBySlug);
router.get('/offer/:token', getPublicOfferByToken);
router.post('/offer/:token/respond', respondToPublicOffer);
router.get('/:jobId', getPublicJobDetails);
router.post('/:jobId/apply', publicApplyLimiter, submitPublicCandidate);

export default router;
