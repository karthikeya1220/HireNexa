"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const authMiddleware_1 = require("../middlewares/authMiddleware");
const workspaceMiddleware_1 = require("../middlewares/workspaceMiddleware");
const billingController_1 = require("../controllers/billingController");
const router = express_1.default.Router();
router.use(authMiddleware_1.authenticate, workspaceMiddleware_1.requireWorkspace, (0, workspaceMiddleware_1.requireWorkspaceRole)(['owner', 'admin']));
router.post('/checkout', billingController_1.createCheckoutSession);
router.post('/portal', billingController_1.createCustomerPortalSession);
exports.default = router;
