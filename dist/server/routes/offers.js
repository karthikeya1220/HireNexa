"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const authMiddleware_1 = require("../middlewares/authMiddleware");
const workspaceMiddleware_1 = require("../middlewares/workspaceMiddleware");
const offerController_1 = require("../controllers/offerController");
const router = express_1.default.Router();
router.use(authMiddleware_1.authenticate, workspaceMiddleware_1.requireWorkspace);
router.get('/', offerController_1.listOffers);
router.post('/', (0, workspaceMiddleware_1.requireWorkspaceRole)(['owner', 'admin', 'recruiter']), offerController_1.createOffer);
router.patch('/:id', (0, workspaceMiddleware_1.requireWorkspaceRole)(['owner', 'admin', 'recruiter', 'hiring_manager']), offerController_1.updateOffer);
router.post('/:id/send', (0, workspaceMiddleware_1.requireWorkspaceRole)(['owner', 'admin', 'recruiter']), offerController_1.sendOffer);
exports.default = router;
