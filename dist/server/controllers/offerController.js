"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.respondToPublicOffer = exports.getPublicOfferByToken = exports.sendOffer = exports.updateOffer = exports.createOffer = exports.listOffers = void 0;
const crypto_1 = __importDefault(require("crypto"));
const db_1 = require("../db");
const audit_1 = require("../utils/audit");
const email_1 = require("../utils/email");
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';
const toClientOffer = (row) => ({
    id: row.id,
    jobId: row.job_id,
    candidateId: row.candidate_id,
    candidateName: row.candidate_name,
    candidateEmail: row.candidate_email,
    jobTitle: row.job_title,
    department: row.department,
    baseSalary: Number(row.base_salary),
    currency: row.currency || 'USD',
    equityShares: row.equity_shares || '',
    signingBonus: Number(row.signing_bonus || 0),
    targetStartDate: row.target_start_date,
    reportingManager: row.reporting_manager,
    status: row.status,
    approvedByHiringManager: row.approved_by_hiring_manager,
    approvedByFinance: row.approved_by_finance,
    signToken: row.sign_token,
    signatureName: row.signature_name,
    sentAt: row.sent_at,
    signedAt: row.signed_at,
});
const listOffers = async (req, res) => {
    try {
        const wsId = req.workspace.id;
        const status = typeof req.query.status === 'string' ? req.query.status : undefined;
        let query = db_1.supabaseAdmin
            .from('offers')
            .select('*')
            .eq('workspace_id', wsId)
            .order('created_at', { ascending: false });
        if (status && status !== 'all') {
            query = query.eq('status', status);
        }
        const { data, error } = await query;
        if (error)
            throw error;
        res.status(200).json((data !== null && data !== void 0 ? data : []).map(toClientOffer));
    }
    catch (err) {
        console.error('Error listing offers:', err);
        res.status(500).json({ error: 'Failed to load offers' });
    }
};
exports.listOffers = listOffers;
const createOffer = async (req, res) => {
    var _a;
    try {
        const wsId = req.workspace.id;
        const { jobId, candidateId, candidateName, candidateEmail, jobTitle, department, baseSalary, currency, equityShares, signingBonus, targetStartDate, reportingManager, } = req.body;
        if (!candidateName || !candidateEmail || !jobTitle || !baseSalary || !targetStartDate) {
            return res.status(400).json({
                error: 'candidateName, candidateEmail, jobTitle, baseSalary, and targetStartDate are required',
            });
        }
        const { data, error } = await db_1.supabaseAdmin
            .from('offers')
            .insert({
            workspace_id: wsId,
            job_id: jobId && (0, db_1.isUuid)(jobId) ? jobId : null,
            candidate_id: candidateId && (0, db_1.isUuid)(candidateId) ? candidateId : null,
            candidate_name: candidateName,
            candidate_email: candidateEmail,
            job_title: jobTitle,
            department: department || 'Engineering',
            base_salary: Number(baseSalary),
            currency: currency || 'USD',
            equity_shares: equityShares || null,
            signing_bonus: Number(signingBonus || 0),
            target_start_date: targetStartDate,
            reporting_manager: reportingManager || 'Hiring Manager',
            status: 'draft',
        })
            .select('*')
            .single();
        if (error)
            throw error;
        await (0, audit_1.recordAuditLog)({
            workspaceId: wsId,
            actorId: req.user.uid,
            actorEmail: (_a = req.user) === null || _a === void 0 ? void 0 : _a.email,
            action: 'offer.created',
            targetType: 'offer',
            targetId: data.id,
            metadata: { candidateName, jobTitle, baseSalary },
        });
        res.status(201).json(toClientOffer(data));
    }
    catch (err) {
        const status = (0, db_1.httpStatusForDbError)(err);
        if (status)
            return res.status(status).json({ error: 'Invalid offer payload' });
        console.error('Error creating offer:', err);
        res.status(500).json({ error: 'Failed to create offer' });
    }
};
exports.createOffer = createOffer;
const updateOffer = async (req, res) => {
    var _a;
    try {
        const wsId = req.workspace.id;
        const { id } = req.params;
        if (!(0, db_1.isUuid)(id))
            return res.status(400).json({ error: 'Invalid offer id' });
        const { data: existing } = await db_1.supabaseAdmin
            .from('offers')
            .select('*')
            .eq('id', id)
            .eq('workspace_id', wsId)
            .maybeSingle();
        if (!existing)
            return res.status(404).json({ error: 'Offer not found' });
        const updates = {};
        if (typeof req.body.approvedByHiringManager === 'boolean') {
            updates.approved_by_hiring_manager = req.body.approvedByHiringManager;
        }
        if (typeof req.body.approvedByFinance === 'boolean') {
            updates.approved_by_finance = req.body.approvedByFinance;
        }
        if (typeof req.body.status === 'string') {
            updates.status = req.body.status;
        }
        const hmApproved = typeof updates.approved_by_hiring_manager === 'boolean'
            ? updates.approved_by_hiring_manager
            : existing.approved_by_hiring_manager;
        const finApproved = typeof updates.approved_by_finance === 'boolean'
            ? updates.approved_by_finance
            : existing.approved_by_finance;
        if (hmApproved && finApproved && existing.status === 'draft') {
            updates.status = 'approved';
        }
        else if ((hmApproved || finApproved) && existing.status === 'draft') {
            updates.status = 'pending_approval';
        }
        const { data, error } = await db_1.supabaseAdmin
            .from('offers')
            .update(updates)
            .eq('id', id)
            .eq('workspace_id', wsId)
            .select('*')
            .single();
        if (error)
            throw error;
        await (0, audit_1.recordAuditLog)({
            workspaceId: wsId,
            actorId: req.user.uid,
            actorEmail: (_a = req.user) === null || _a === void 0 ? void 0 : _a.email,
            action: 'offer.updated',
            targetType: 'offer',
            targetId: id,
            metadata: updates,
        });
        res.status(200).json(toClientOffer(data));
    }
    catch (err) {
        console.error('Error updating offer:', err);
        res.status(500).json({ error: 'Failed to update offer' });
    }
};
exports.updateOffer = updateOffer;
const sendOffer = async (req, res) => {
    var _a;
    try {
        const wsId = req.workspace.id;
        const { id } = req.params;
        if (!(0, db_1.isUuid)(id))
            return res.status(400).json({ error: 'Invalid offer id' });
        const { data: existing } = await db_1.supabaseAdmin
            .from('offers')
            .select('*')
            .eq('id', id)
            .eq('workspace_id', wsId)
            .maybeSingle();
        if (!existing)
            return res.status(404).json({ error: 'Offer not found' });
        const signToken = existing.sign_token || crypto_1.default.randomBytes(24).toString('hex');
        const signUrl = `${FRONTEND_URL}/offer/${signToken}`;
        await (0, email_1.sendEmail)({
            to: existing.candidate_email,
            subject: `Official Offer of Employment: ${existing.job_title} at ${req.workspace.name}`,
            html: (0, email_1.renderEmailLayout)(`Offer of Employment — ${existing.job_title}`, `<p>Dear ${existing.candidate_name},</p>
         <p>We are thrilled to extend you an offer to join <strong>${req.workspace.name}</strong> as <strong>${existing.job_title}</strong>.</p>
         <ul style="padding-left:18px;margin:16px 0;">
           <li><strong>Base Salary:</strong> ${existing.currency} ${Number(existing.base_salary).toLocaleString()} / year</li>
           ${existing.signing_bonus ? `<li><strong>Signing Bonus:</strong> ${existing.currency} ${Number(existing.signing_bonus).toLocaleString()}</li>` : ''}
           ${existing.equity_shares ? `<li><strong>Equity:</strong> ${existing.equity_shares}</li>` : ''}
           <li><strong>Target Start Date:</strong> ${existing.target_start_date}</li>
         </ul>
         <p style="margin:24px 0;">
           <a href="${signUrl}" style="background:#18181b;color:#ffffff;padding:12px 22px;border-radius:8px;text-decoration:none;font-weight:500;">Review &amp; Sign Offer</a>
         </p>`),
        });
        const { data: updated, error } = await db_1.supabaseAdmin
            .from('offers')
            .update({
            status: 'sent',
            sign_token: signToken,
            sent_at: new Date().toISOString(),
        })
            .eq('id', id)
            .eq('workspace_id', wsId)
            .select('*')
            .single();
        if (error)
            throw error;
        await (0, audit_1.recordAuditLog)({
            workspaceId: wsId,
            actorId: req.user.uid,
            actorEmail: (_a = req.user) === null || _a === void 0 ? void 0 : _a.email,
            action: 'offer.sent',
            targetType: 'offer',
            targetId: id,
            metadata: { candidateEmail: existing.candidate_email },
        });
        res.status(200).json(toClientOffer(updated));
    }
    catch (err) {
        console.error('Error sending offer:', err);
        res.status(500).json({ error: 'Failed to send offer' });
    }
};
exports.sendOffer = sendOffer;
// Public candidate offer view (no auth required; keyed by secret sign_token)
const getPublicOfferByToken = async (req, res) => {
    var _a;
    try {
        const { token } = req.params;
        if (!token)
            return res.status(400).json({ error: 'Token required' });
        const { data, error } = await db_1.supabaseAdmin
            .from('offers')
            .select('*, workspace:workspaces(name, domain)')
            .eq('sign_token', token)
            .maybeSingle();
        if (error)
            throw error;
        if (!data)
            return res.status(404).json({ error: 'Offer not found or link expired' });
        res.status(200).json({
            ...toClientOffer(data),
            companyName: ((_a = data.workspace) === null || _a === void 0 ? void 0 : _a.name) || 'HireNexa Partner',
        });
    }
    catch (err) {
        console.error('Error fetching public offer:', err);
        res.status(500).json({ error: 'Failed to load offer' });
    }
};
exports.getPublicOfferByToken = getPublicOfferByToken;
const respondToPublicOffer = async (req, res) => {
    try {
        const { token } = req.params;
        const { action, signatureName } = req.body;
        if (!token || (action !== 'sign' && action !== 'decline')) {
            return res.status(400).json({ error: 'Valid token and action (sign or decline) required' });
        }
        if (action === 'sign' && (!signatureName || !signatureName.trim())) {
            return res.status(400).json({ error: 'Legal signature name is required to accept' });
        }
        const { data: existing, error: fetchErr } = await db_1.supabaseAdmin
            .from('offers')
            .select('*')
            .eq('sign_token', token)
            .maybeSingle();
        if (fetchErr)
            throw fetchErr;
        if (!existing)
            return res.status(404).json({ error: 'Offer not found' });
        if (existing.status === 'signed' || existing.status === 'declined') {
            return res.status(409).json({ error: `Offer has already been ${existing.status}` });
        }
        const { data: updated, error } = await db_1.supabaseAdmin
            .from('offers')
            .update({
            status: action === 'sign' ? 'signed' : 'declined',
            signature_name: action === 'sign' ? signatureName.trim() : null,
            signed_at: new Date().toISOString(),
        })
            .eq('id', existing.id)
            .select('*')
            .single();
        if (error)
            throw error;
        await (0, audit_1.recordAuditLog)({
            workspaceId: existing.workspace_id,
            actorId: existing.candidate_email,
            actorEmail: existing.candidate_email,
            action: action === 'sign' ? 'offer.signed' : 'offer.declined',
            targetType: 'offer',
            targetId: existing.id,
            metadata: { signatureName: signatureName || null },
        });
        res.status(200).json(toClientOffer(updated));
    }
    catch (err) {
        console.error('Error responding to public offer:', err);
        res.status(500).json({ error: 'Failed to record offer response' });
    }
};
exports.respondToPublicOffer = respondToPublicOffer;
