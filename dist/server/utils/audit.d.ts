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
export declare function recordAuditLog(input: AuditLogInput): Promise<void>;
