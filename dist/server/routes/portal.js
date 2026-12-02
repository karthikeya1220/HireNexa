"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const portalController_1 = require("../controllers/portalController");
const offerController_1 = require("../controllers/offerController");
const router = express_1.default.Router();
const publicApplyLimiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000,
    max: 20,
    standardHeaders: true,
    legacyHeaders: false,
});
// Public routes for candidates (no authentication required)
router.get('/careers/:slug', portalController_1.getPublicCareersBySlug);
router.get('/offer/:token', offerController_1.getPublicOfferByToken);
router.post('/offer/:token/respond', offerController_1.respondToPublicOffer);
router.get('/:jobId', portalController_1.getPublicJobDetails);
router.post('/:jobId/apply', publicApplyLimiter, portalController_1.submitPublicCandidate);
exports.default = router;
