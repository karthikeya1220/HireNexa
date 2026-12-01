"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.recordAuditLog = recordAuditLog;
const db_1 = require("../db");
/**
 * Records an immutable workspace audit event. Never throws so business
 * mutations aren't blocked by non-critical telemetry failures.
 */
async function recordAuditLog(input) {
    var _a, _b, _c;
    try {
        await db_1.supabaseAdmin.from('audit_logs').insert({
            workspace_id: input.workspaceId,
            actor_id: input.actorId,
            actor_email: (_a = input.actorEmail) !== null && _a !== void 0 ? _a : null,
            action: input.action,
            target_type: input.targetType,
            target_id: (_b = input.targetId) !== null && _b !== void 0 ? _b : null,
            metadata: (_c = input.metadata) !== null && _c !== void 0 ? _c : {},
        });
    }
    catch (err) {
        console.error('[AUDIT] Failed to write audit log:', err);
    }
}
