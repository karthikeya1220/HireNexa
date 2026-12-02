"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.listAuditLogs = exports.seedDemoWorkspaceData = exports.removeWorkspaceMember = exports.acceptWorkspaceInvite = exports.inviteWorkspaceMember = exports.listWorkspaceMembers = exports.updateCurrentWorkspace = exports.getCurrentWorkspaceDetails = exports.switchActiveWorkspace = exports.createWorkspace = exports.listMyWorkspaces = void 0;
const crypto_1 = __importDefault(require("crypto"));
const db_1 = require("../db");
const plan_limits_1 = require("../utils/plan-limits");
const audit_1 = require("../utils/audit");
const email_1 = require("../utils/email");
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';
const slugify = (text) => text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || `workspace-${Date.now()}`;
const listMyWorkspaces = async (req, res) => {
    var _a, _b, _c, _d;
    try {
        const uid = (_a = req.user) === null || _a === void 0 ? void 0 : _a.uid;
        if (!uid)
            return res.status(401).json({ error: 'User not authenticated' });
        const { data, error } = await db_1.supabaseAdmin
            .from('workspace_members')
            .select('role, department, created_at, workspace:workspaces(id, name, slug, domain, company_size, plan, subscription_status, ai_credits_used, ai_credits_reset_at, created_at)')
            .eq('user_id', uid)
            .order('created_at', { ascending: true });
        if (error)
            throw error;
        const { data: userRow } = await db_1.supabaseAdmin
            .from('users')
            .select('active_workspace_id')
            .eq('uid', uid)
            .maybeSingle();
        const workspaces = (data !== null && data !== void 0 ? data : [])
            .filter((row) => row.workspace)
            .map((row) => ({
            ...row.workspace,
            myRole: row.role,
            limits: (0, plan_limits_1.getPlanLimits)(row.workspace.plan),
            isActive: row.workspace.id === (userRow === null || userRow === void 0 ? void 0 : userRow.active_workspace_id),
        }));
        res.status(200).json({ workspaces, activeWorkspaceId: (_d = (_b = userRow === null || userRow === void 0 ? void 0 : userRow.active_workspace_id) !== null && _b !== void 0 ? _b : (_c = workspaces[0]) === null || _c === void 0 ? void 0 : _c.id) !== null && _d !== void 0 ? _d : null });
    }
    catch (err) {
        console.error('Error listing workspaces:', err);
        res.status(500).json({ error: 'Failed to list workspaces' });
    }
};
exports.listMyWorkspaces = listMyWorkspaces;
const createWorkspace = async (req, res) => {
    var _a, _b;
    try {
        const uid = (_a = req.user) === null || _a === void 0 ? void 0 : _a.uid;
        if (!uid)
            return res.status(401).json({ error: 'User not authenticated' });
        const { name, slug, domain, company_size } = req.body;
        if (!name || !name.trim()) {
            return res.status(400).json({ error: 'Workspace name is required' });
        }
        const baseSlug = slugify(slug || name);
        const uniqueSlug = `${baseSlug}-${crypto_1.default.randomBytes(2).toString('hex')}`;
        const { data: workspace, error: wsErr } = await db_1.supabaseAdmin
            .from('workspaces')
            .insert({
            name: name.trim(),
            slug: uniqueSlug,
            domain: (domain === null || domain === void 0 ? void 0 : domain.trim()) || null,
            company_size: (company_size === null || company_size === void 0 ? void 0 : company_size.trim()) || null,
            plan: 'starter',
            subscription_status: 'active',
        })
            .select('*')
            .single();
        if (wsErr)
            throw wsErr;
        const { error: memErr } = await db_1.supabaseAdmin.from('workspace_members').insert({
            workspace_id: workspace.id,
            user_id: uid,
            role: 'owner',
            department: 'Leadership',
        });
        if (memErr)
            throw memErr;
        await db_1.supabaseAdmin
            .from('users')
            .update({ active_workspace_id: workspace.id, profile_complete: true })
            .eq('uid', uid);
        await (0, audit_1.recordAuditLog)({
            workspaceId: workspace.id,
            actorId: uid,
            actorEmail: (_b = req.user) === null || _b === void 0 ? void 0 : _b.email,
            action: 'workspace.created',
            targetType: 'workspace',
            targetId: workspace.id,
            metadata: { name: workspace.name },
        });
        res.status(201).json({
            ...workspace,
            myRole: 'owner',
            limits: (0, plan_limits_1.getPlanLimits)(workspace.plan),
        });
    }
    catch (err) {
        const status = (0, db_1.httpStatusForDbError)(err);
        if (status)
            return res.status(status).json({ error: 'Workspace slug conflict or invalid input' });
        console.error('Error creating workspace:', err);
        res.status(500).json({ error: 'Failed to create workspace' });
    }
};
exports.createWorkspace = createWorkspace;
const switchActiveWorkspace = async (req, res) => {
    var _a;
    try {
        const uid = (_a = req.user) === null || _a === void 0 ? void 0 : _a.uid;
        const { workspaceId } = req.body;
        if (!uid)
            return res.status(401).json({ error: 'User not authenticated' });
        if (!workspaceId || !(0, db_1.isUuid)(workspaceId)) {
            return res.status(400).json({ error: 'Valid workspaceId is required' });
        }
        const { data: member } = await db_1.supabaseAdmin
            .from('workspace_members')
            .select('id')
            .eq('workspace_id', workspaceId)
            .eq('user_id', uid)
            .maybeSingle();
        if (!member) {
            return res.status(403).json({ error: 'You are not a member of this workspace' });
        }
        const { error } = await db_1.supabaseAdmin
            .from('users')
            .update({ active_workspace_id: workspaceId })
            .eq('uid', uid);
        if (error)
            throw error;
        res.status(200).json({ activeWorkspaceId: workspaceId });
    }
    catch (err) {
        console.error('Error switching workspace:', err);
        res.status(500).json({ error: 'Failed to switch workspace' });
    }
};
exports.switchActiveWorkspace = switchActiveWorkspace;
const getCurrentWorkspaceDetails = async (req, res) => {
    var _a;
    try {
        const wsId = req.workspace.id;
        const [{ data: workspace, error: wsErr }, { count: activeJobsCount }, { count: membersCount }] = await Promise.all([
            db_1.supabaseAdmin.from('workspaces').select('*').eq('id', wsId).single(),
            db_1.supabaseAdmin
                .from('jobs')
                .select('id', { count: 'exact', head: true })
                .eq('workspace_id', wsId)
                .eq('status', 'active'),
            db_1.supabaseAdmin
                .from('workspace_members')
                .select('id', { count: 'exact', head: true })
                .eq('workspace_id', wsId),
        ]);
        if (wsErr)
            throw wsErr;
        res.status(200).json({
            ...workspace,
            myRole: req.workspace.role,
            limits: (0, plan_limits_1.getPlanLimits)(workspace.plan),
            usage: {
                activeJobs: activeJobsCount !== null && activeJobsCount !== void 0 ? activeJobsCount : 0,
                seats: membersCount !== null && membersCount !== void 0 ? membersCount : 1,
                aiCreditsUsed: (_a = workspace.ai_credits_used) !== null && _a !== void 0 ? _a : 0,
            },
        });
    }
    catch (err) {
        console.error('Error fetching workspace details:', err);
        res.status(500).json({ error: 'Failed to fetch workspace details' });
    }
};
exports.getCurrentWorkspaceDetails = getCurrentWorkspaceDetails;
const updateCurrentWorkspace = async (req, res) => {
    var _a;
    try {
        const wsId = req.workspace.id;
        const { name, slug, domain, company_size } = req.body;
        const updates = {};
        if (typeof name === 'string' && name.trim())
            updates.name = name.trim();
        if (typeof slug === 'string' && slug.trim())
            updates.slug = slugify(slug);
        if (typeof domain === 'string')
            updates.domain = domain.trim() || null;
        if (typeof company_size === 'string')
            updates.company_size = company_size.trim() || null;
        if (Object.keys(updates).length === 0) {
            return res.status(400).json({ error: 'No valid fields to update' });
        }
        const { data, error } = await db_1.supabaseAdmin
            .from('workspaces')
            .update(updates)
            .eq('id', wsId)
            .select('*')
            .single();
        if (error)
            throw error;
        await (0, audit_1.recordAuditLog)({
            workspaceId: wsId,
            actorId: req.user.uid,
            actorEmail: (_a = req.user) === null || _a === void 0 ? void 0 : _a.email,
            action: 'workspace.updated',
            targetType: 'workspace',
            targetId: wsId,
            metadata: updates,
        });
        res.status(200).json({ ...data, myRole: req.workspace.role, limits: (0, plan_limits_1.getPlanLimits)(data.plan) });
    }
    catch (err) {
        const status = (0, db_1.httpStatusForDbError)(err);
        if (status)
            return res.status(status).json({ error: 'Slug already taken or invalid input' });
        console.error('Error updating workspace:', err);
        res.status(500).json({ error: 'Failed to update workspace' });
    }
};
exports.updateCurrentWorkspace = updateCurrentWorkspace;
const listWorkspaceMembers = async (req, res) => {
    try {
        const wsId = req.workspace.id;
        const [{ data: members, error: mErr }, { data: invites, error: iErr }] = await Promise.all([
            db_1.supabaseAdmin
                .from('workspace_members')
                .select('id, role, department, created_at, user:users(uid, email, name)')
                .eq('workspace_id', wsId)
                .order('created_at', { ascending: true }),
            db_1.supabaseAdmin
                .from('workspace_invites')
                .select('id, email, name, role, department, expires_at, created_at')
                .eq('workspace_id', wsId)
                .is('accepted_at', null)
                .order('created_at', { ascending: false }),
        ]);
        if (mErr)
            throw mErr;
        if (iErr)
            throw iErr;
        res.status(200).json({
            members: (members !== null && members !== void 0 ? members : []).map((m) => {
                var _a, _b, _c, _d, _e;
                return ({
                    id: m.id,
                    userId: (_a = m.user) === null || _a === void 0 ? void 0 : _a.uid,
                    name: ((_b = m.user) === null || _b === void 0 ? void 0 : _b.name) || ((_d = (_c = m.user) === null || _c === void 0 ? void 0 : _c.email) === null || _d === void 0 ? void 0 : _d.split('@')[0]) || 'Member',
                    email: ((_e = m.user) === null || _e === void 0 ? void 0 : _e.email) || '',
                    role: m.role,
                    department: m.department || 'General',
                    addedAt: m.created_at,
                });
            }),
            invites: invites !== null && invites !== void 0 ? invites : [],
        });
    }
    catch (err) {
        console.error('Error listing workspace members:', err);
        res.status(500).json({ error: 'Failed to list workspace members' });
    }
};
exports.listWorkspaceMembers = listWorkspaceMembers;
const inviteWorkspaceMember = async (req, res) => {
    var _a, _b;
    try {
        const wsId = req.workspace.id;
        const limits = (0, plan_limits_1.getPlanLimits)(req.workspace.plan);
        const { email, name, role, department } = req.body;
        if (!email || !email.includes('@')) {
            return res.status(400).json({ error: 'Valid email is required' });
        }
        const allowedInviteRoles = new Set(['admin', 'recruiter', 'hiring_manager', 'interviewer']);
        const safeRole = role && allowedInviteRoles.has(role) ? role : 'recruiter';
        // Enforce seat limit
        if (limits.seats > 0) {
            const [{ count: memberCount }, { count: inviteCount }] = await Promise.all([
                db_1.supabaseAdmin.from('workspace_members').select('id', { count: 'exact', head: true }).eq('workspace_id', wsId),
                db_1.supabaseAdmin
                    .from('workspace_invites')
                    .select('id', { count: 'exact', head: true })
                    .eq('workspace_id', wsId)
                    .is('accepted_at', null),
            ]);
            if ((memberCount !== null && memberCount !== void 0 ? memberCount : 0) + (inviteCount !== null && inviteCount !== void 0 ? inviteCount : 0) >= limits.seats) {
                return res.status(402).json({
                    error: `Seat limit (${limits.seats}) reached on the ${limits.label} plan. Upgrade to invite more team members.`,
                    code: 'PLAN_LIMIT_REACHED',
                });
            }
        }
        const token = crypto_1.default.randomBytes(24).toString('hex');
        const { data: invite, error } = await db_1.supabaseAdmin
            .from('workspace_invites')
            .insert({
            workspace_id: wsId,
            email: email.trim().toLowerCase(),
            name: (name === null || name === void 0 ? void 0 : name.trim()) || null,
            role: safeRole,
            department: (department === null || department === void 0 ? void 0 : department.trim()) || 'Engineering',
            token,
            invited_by: req.user.uid,
        })
            .select('*')
            .single();
        if (error)
            throw error;
        const acceptUrl = `${FRONTEND_URL}/onboarding?invite=${token}`;
        await (0, email_1.sendEmail)({
            to: invite.email,
            subject: `You're invited to join ${req.workspace.name} on HireNexa`,
            html: (0, email_1.renderEmailLayout)(`Join ${req.workspace.name} on HireNexa`, `<p>Hi ${invite.name || 'there'},</p>
         <p><strong>${(_a = req.user) === null || _a === void 0 ? void 0 : _a.email}</strong> invited you to join <strong>${req.workspace.name}</strong> as a <strong>${safeRole.replace('_', ' ')}</strong>.</p>
         <p style="margin:24px 0;">
           <a href="${acceptUrl}" style="background:#18181b;color:#ffffff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:500;">Accept Workspace Invite</a>
         </p>
         <p style="font-size:13px;color:#71717a;">This invite expires in 7 days.</p>`),
        });
        await (0, audit_1.recordAuditLog)({
            workspaceId: wsId,
            actorId: req.user.uid,
            actorEmail: (_b = req.user) === null || _b === void 0 ? void 0 : _b.email,
            action: 'workspace.member_invited',
            targetType: 'workspace_invite',
            targetId: invite.id,
            metadata: { email: invite.email, role: safeRole },
        });
        res.status(201).json(invite);
    }
    catch (err) {
        console.error('Error inviting member:', err);
        res.status(500).json({ error: 'Failed to send workspace invite' });
    }
};
exports.inviteWorkspaceMember = inviteWorkspaceMember;
const acceptWorkspaceInvite = async (req, res) => {
    var _a;
    try {
        const uid = (_a = req.user) === null || _a === void 0 ? void 0 : _a.uid;
        const { token } = req.params;
        if (!uid)
            return res.status(401).json({ error: 'User not authenticated' });
        if (!token)
            return res.status(400).json({ error: 'Invite token is required' });
        const { data: invite, error } = await db_1.supabaseAdmin
            .from('workspace_invites')
            .select('*')
            .eq('token', token)
            .is('accepted_at', null)
            .maybeSingle();
        if (error)
            throw error;
        if (!invite)
            return res.status(404).json({ error: 'Invite not found or already used' });
        if (new Date(invite.expires_at).getTime() < Date.now()) {
            return res.status(410).json({ error: 'This invite has expired' });
        }
        await db_1.supabaseAdmin.from('workspace_members').upsert({
            workspace_id: invite.workspace_id,
            user_id: uid,
            role: invite.role,
            department: invite.department,
        }, { onConflict: 'workspace_id,user_id' });
        await db_1.supabaseAdmin
            .from('workspace_invites')
            .update({ accepted_at: new Date().toISOString() })
            .eq('id', invite.id);
        await db_1.supabaseAdmin
            .from('users')
            .update({ active_workspace_id: invite.workspace_id, profile_complete: true })
            .eq('uid', uid);
        res.status(200).json({ workspaceId: invite.workspace_id, role: invite.role });
    }
    catch (err) {
        console.error('Error accepting invite:', err);
        res.status(500).json({ error: 'Failed to accept workspace invite' });
    }
};
exports.acceptWorkspaceInvite = acceptWorkspaceInvite;
const removeWorkspaceMember = async (req, res) => {
    var _a;
    try {
        const wsId = req.workspace.id;
        const { memberId } = req.params;
        if (!(0, db_1.isUuid)(memberId))
            return res.status(400).json({ error: 'Invalid member id' });
        const { data: target } = await db_1.supabaseAdmin
            .from('workspace_members')
            .select('id, role, user_id')
            .eq('id', memberId)
            .eq('workspace_id', wsId)
            .maybeSingle();
        if (!target)
            return res.status(404).json({ error: 'Member not found' });
        if (target.role === 'owner') {
            return res.status(400).json({ error: 'Workspace owner cannot be removed' });
        }
        const { error } = await db_1.supabaseAdmin
            .from('workspace_members')
            .delete()
            .eq('id', memberId)
            .eq('workspace_id', wsId);
        if (error)
            throw error;
        await (0, audit_1.recordAuditLog)({
            workspaceId: wsId,
            actorId: req.user.uid,
            actorEmail: (_a = req.user) === null || _a === void 0 ? void 0 : _a.email,
            action: 'workspace.member_removed',
            targetType: 'workspace_member',
            targetId: memberId,
            metadata: { removedUserId: target.user_id },
        });
        res.status(200).json({ message: 'Member removed' });
    }
    catch (err) {
        console.error('Error removing member:', err);
        res.status(500).json({ error: 'Failed to remove workspace member' });
    }
};
exports.removeWorkspaceMember = removeWorkspaceMember;
const seedDemoWorkspaceData = async (req, res) => {
    var _a, _b, _c;
    try {
        const wsId = req.workspace.id;
        const uid = req.user.uid;
        // Avoid duplicating if workspace already has jobs
        const { count } = await db_1.supabaseAdmin
            .from('jobs')
            .select('id', { count: 'exact', head: true })
            .eq('workspace_id', wsId);
        if ((count !== null && count !== void 0 ? count : 0) > 0) {
            return res.status(200).json({ message: 'Workspace already contains jobs', seeded: false });
        }
        const { data: job, error: jobErr } = await db_1.supabaseAdmin
            .from('jobs')
            .insert({
            workspace_id: wsId,
            title: 'Senior Full-Stack Engineer (Sample)',
            company: req.workspace.name,
            location: 'Remote / Hybrid',
            description: 'Sample requisition created to help you explore HireNexa triage, scorecards, interviews, and offers.',
            employment_type: 'Full-time',
            experience_required: '4+ years',
            salary_range: '$140,000 - $175,000',
            status: 'active',
            skills_required: ['TypeScript', 'React', 'Node.js', 'PostgreSQL'],
            requirements: ['4+ years building SaaS web apps', 'Strong SQL & API design'],
            benefits: ['Remote-first', 'Health & dental', 'Equity'],
            total_applications: 2,
            shortlisted: 1,
            in_progress: 1,
            metadata: { created_by: (_a = req.user) === null || _a === void 0 ? void 0 : _a.email, created_by_id: uid, sample: true },
            assigned_recruiters: [uid],
        })
            .select('*')
            .single();
        if (jobErr)
            throw jobErr;
        await db_1.supabaseAdmin.from('job_candidates').insert([
            {
                workspace_id: wsId,
                job_id: job.id,
                filename: 'sample_aarav_sharma.pdf',
                name: 'Aarav Sharma',
                email: 'aarav.sharma.sample@example.com',
                match_analysis: {
                    overall_match: 92,
                    skills_match: 94,
                    experience_match: 90,
                    matching_skills: ['TypeScript', 'React', 'Node.js', 'PostgreSQL'],
                    missing_skills: [],
                    strengths: ['Led multi-tenant SaaS migration', 'Strong Postgres indexing'],
                },
                analysis: {
                    name: 'Aarav Sharma',
                    email: 'aarav.sharma.sample@example.com',
                    experience_years: 6,
                    key_skills: ['TypeScript', 'React', 'Node.js', 'PostgreSQL'],
                    summary: 'Staff-track full-stack engineer with 6 years in B2B SaaS.',
                },
                tracking: { status: 'interview_scheduled', notes: 'Sample shortlisted candidate' },
                user_id: uid,
            },
            {
                workspace_id: wsId,
                job_id: job.id,
                filename: 'sample_maya_lin.pdf',
                name: 'Maya Lin',
                email: 'maya.lin.sample@example.com',
                match_analysis: {
                    overall_match: 84,
                    skills_match: 82,
                    experience_match: 86,
                    matching_skills: ['TypeScript', 'React', 'Node.js'],
                    missing_skills: ['PostgreSQL'],
                    strengths: ['Design systems & frontend performance'],
                },
                analysis: {
                    name: 'Maya Lin',
                    email: 'maya.lin.sample@example.com',
                    experience_years: 4,
                    key_skills: ['TypeScript', 'React', 'Node.js', 'GraphQL'],
                    summary: 'Product-minded frontend/full-stack engineer.',
                },
                tracking: { status: 'shortlisted', notes: 'Sample candidate in triage' },
                user_id: uid,
            },
        ]);
        await db_1.supabaseAdmin.from('interviews').insert({
            workspace_id: wsId,
            job_id: job.id,
            candidate_name: 'Aarav Sharma',
            candidate_email: 'aarav.sharma.sample@example.com',
            candidate_filename: 'sample_aarav_sharma.pdf',
            stage: 'Technical Deep-Dive',
            scheduled_for: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
            duration_minutes: 45,
            interviewer_id: uid,
            interviewer_name: ((_c = (_b = req.user) === null || _b === void 0 ? void 0 : _b.email) === null || _c === void 0 ? void 0 : _c.split('@')[0]) || 'Hiring Manager',
            interviewer_role: 'Engineering Lead',
            meeting_url: 'https://meet.google.com/sample-hirenexa',
            status: 'scheduled',
        });
        res.status(201).json({ message: 'Sample workspace data created', seeded: true, jobId: job.id });
    }
    catch (err) {
        console.error('Error seeding demo workspace:', err);
        res.status(500).json({ error: 'Failed to seed sample workspace data' });
    }
};
exports.seedDemoWorkspaceData = seedDemoWorkspaceData;
const listAuditLogs = async (req, res) => {
    try {
        const wsId = req.workspace.id;
        const { data, error } = await db_1.supabaseAdmin
            .from('audit_logs')
            .select('id, actor_id, actor_email, action, target_type, target_id, metadata, created_at')
            .eq('workspace_id', wsId)
            .order('created_at', { ascending: false })
            .limit(50);
        if (error)
            throw error;
        res.status(200).json(data !== null && data !== void 0 ? data : []);
    }
    catch (err) {
        console.error('Error fetching audit logs:', err);
        res.status(500).json({ error: 'Failed to fetch audit logs' });
    }
};
exports.listAuditLogs = listAuditLogs;
