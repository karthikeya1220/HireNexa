"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const authMiddleware_1 = require("../middlewares/authMiddleware");
const workspaceMiddleware_1 = require("../middlewares/workspaceMiddleware");
const interviewController_1 = require("../controllers/interviewController");
const router = express_1.default.Router();
router.use(authMiddleware_1.authenticate, workspaceMiddleware_1.requireWorkspace);
router.get('/', interviewController_1.listInterviews);
router.post('/', interviewController_1.createInterview);
router.patch('/:id', interviewController_1.updateInterview);
router.post('/:id/scorecard', interviewController_1.submitInterviewScorecard);
exports.default = router;
