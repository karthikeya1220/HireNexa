import { supabaseAdmin } from '../db';

export interface AuditLogInput {
  workspaceId: string;
  actorId: string;
  actorEmail?: string;
  action: string;
  targetType: string;
  targetId?: string;
  metadata?: Record<string, unknown>;
}

/**
 * Records an immutable workspace audit event. Never throws so business
 * mutations aren't blocked by non-critical telemetry failures.
 */
export async function recordAuditLog(input: AuditLogInput): Promise<void> {
  try {
    await supabaseAdmin.from('audit_logs').insert({
      workspace_id: input.workspaceId,
      actor_id: input.actorId,
      actor_email: input.actorEmail ?? null,
      action: input.action,
      target_type: input.targetType,
      target_id: input.targetId ?? null,
      metadata: input.metadata ?? {},
    });
  } catch (err) {
    console.error('[AUDIT] Failed to write audit log:', err);
  }
}
