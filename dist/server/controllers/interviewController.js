"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.submitInterviewScorecard = exports.updateInterview = exports.createInterview = exports.listInterviews = void 0;
const db_1 = require("../db");
const audit_1 = require("../utils/audit");
const email_1 = require("../utils/email");
const listInterviews = async (req, res) => {
    try {
        const wsId = req.workspace.id;
        const status = typeof req.query.status === 'string' ? req.query.status : undefined;
        let query = db_1.supabaseAdmin
            .from('interviews')
            .select('*, job:jobs(title)')
            .eq('workspace_id', wsId)
            .order('scheduled_for', { ascending: true });
        if (status && status !== 'all') {
            query = query.eq('status', status);
        }
        const { data, error } = await query;
        if (error)
            throw error;
        const interviews = (data !== null && data !== void 0 ? data : []).map((row) => {
            var _a;
            return ({
                id: row.id,
                jobId: row.job_id,
                jobTitle: ((_a = row.job) === null || _a === void 0 ? void 0 : _a.title) || 'Open Role',
                candidateId: row.candidate_id,
                candidateName: row.candidate_name,
                candidateEmail: row.candidate_email,
                candidateFilename: row.candidate_filename || '',
                stage: row.stage,
                scheduledFor: row.scheduled_for,
                durationMinutes: row.duration_minutes,
                interviewerId: row.interviewer_id,
                interviewerName: row.interviewer_name,
                interviewerRole: row.interviewer_role || 'Interviewer',
                meetingUrl: row.meeting_url || '',
                status: row.status,
                scorecardSubmitted: row.scorecard_submitted,
                recruiterNotes: row.recruiter_notes || '',
            });
        });
        res.status(200).json(interviews);
    }
    catch (err) {
        console.error('Error listing interviews:', err);
        res.status(500).json({ error: 'Failed to load interviews' });
    }
};
exports.listInterviews = listInterviews;
const createInterview = async (req, res) => {
    var _a, _b, _c;
    try {
        const wsId = req.workspace.id;
        const { jobId, candidateId, candidateName, candidateEmail, candidateFilename, stage, scheduledFor, durationMinutes, interviewerName, interviewerRole, meetingUrl, recruiterNotes, sendInviteEmail, } = req.body;
        if (!jobId || !(0, db_1.isUuid)(jobId) || !candidateName || !candidateEmail || !stage || !scheduledFor) {
            return res.status(400).json({
                error: 'jobId, candidateName, candidateEmail, stage, and scheduledFor are required',
            });
        }
        const { data: job } = await db_1.supabaseAdmin
            .from('jobs')
            .select('id, title')
            .eq('id', jobId)
            .eq('workspace_id', wsId)
            .maybeSingle();
        if (!job)
            return res.status(404).json({ error: 'Job not found in workspace' });
        const { data: created, error } = await db_1.supabaseAdmin
            .from('interviews')
            .insert({
            workspace_id: wsId,
            job_id: jobId,
            candidate_id: candidateId && (0, db_1.isUuid)(candidateId) ? candidateId : null,
            candidate_name: candidateName,
            candidate_email: candidateEmail,
            candidate_filename: candidateFilename || null,
            stage,
            scheduled_for: new Date(scheduledFor).toISOString(),
            duration_minutes: Number(durationMinutes) || 45,
            interviewer_id: req.user.uid,
            interviewer_name: interviewerName || ((_b = (_a = req.user) === null || _a === void 0 ? void 0 : _a.email) === null || _b === void 0 ? void 0 : _b.split('@')[0]) || 'Interviewer',
            interviewer_role: interviewerRole || 'Hiring Team',
            meeting_url: meetingUrl || null,
            recruiter_notes: recruiterNotes || null,
            status: 'scheduled',
        })
            .select('*')
            .single();
        if (error)
            throw error;
        if (candidateId && (0, db_1.isUuid)(candidateId)) {
            const { data: cand } = await db_1.supabaseAdmin
                .from('job_candidates')
                .select('tracking')
                .eq('id', candidateId)
                .maybeSingle();
            await db_1.supabaseAdmin
                .from('job_candidates')
                .update({ tracking: { ...((cand === null || cand === void 0 ? void 0 : cand.tracking) || {}), status: 'interview_scheduled' } })
                .eq('id', candidateId);
        }
        if (sendInviteEmail) {
            await (0, email_1.sendEmail)({
                to: candidateEmail,
                subject: `Interview Scheduled: ${job.title} at ${req.workspace.name}`,
                html: (0, email_1.renderEmailLayout)(`Interview Confirmed — ${stage}`, `<p>Hi ${candidateName},</p>
           <p>Your <strong>${stage}</strong> interview for <strong>${job.title}</strong> at <strong>${req.workspace.name}</strong> is scheduled for <strong>${new Date(created.scheduled_for).toLocaleString()}</strong> (${created.duration_minutes} mins).</p>
           ${meetingUrl ? `<p><a href="${meetingUrl}" style="background:#18181b;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;display:inline-block;">Join Meeting</a></p>` : ''}`),
            }).catch((e) => console.error('Interview email error:', e));
        }
        await (0, audit_1.recordAuditLog)({
            workspaceId: wsId,
            actorId: req.user.uid,
            actorEmail: (_c = req.user) === null || _c === void 0 ? void 0 : _c.email,
            action: 'interview.scheduled',
            targetType: 'interview',
            targetId: created.id,
            metadata: { candidateName, stage, jobId },
        });
        res.status(201).json({
            ...created,
            jobId: created.job_id,
            jobTitle: job.title,
            candidateName: created.candidate_name,
            candidateEmail: created.candidate_email,
            candidateFilename: created.candidate_filename || '',
            scheduledFor: created.scheduled_for,
            durationMinutes: created.duration_minutes,
            interviewerName: created.interviewer_name,
            interviewerRole: created.interviewer_role || 'Interviewer',
            meetingUrl: created.meeting_url || '',
            scorecardSubmitted: created.scorecard_submitted,
        });
    }
    catch (err) {
        const status = (0, db_1.httpStatusForDbError)(err);
        if (status)
            return res.status(status).json({ error: 'Invalid interview payload' });
        console.error('Error creating interview:', err);
        res.status(500).json({ error: 'Failed to schedule interview' });
    }
};
exports.createInterview = createInterview;
const updateInterview = async (req, res) => {
    try {
        const wsId = req.workspace.id;
        const { id } = req.params;
        if (!(0, db_1.isUuid)(id))
            return res.status(400).json({ error: 'Invalid interview id' });
        const allowed = ['status', 'scheduled_for', 'meeting_url', 'recruiter_notes', 'scorecard_submitted'];
        const updates = {};
        for (const key of allowed) {
            if (key in req.body)
                updates[key] = req.body[key];
        }
        const { data, error } = await db_1.supabaseAdmin
            .from('interviews')
            .update(updates)
            .eq('id', id)
            .eq('workspace_id', wsId)
            .select('*')
            .maybeSingle();
        if (error)
            throw error;
        if (!data)
            return res.status(404).json({ error: 'Interview not found' });
        res.status(200).json(data);
    }
    catch (err) {
        console.error('Error updating interview:', err);
        res.status(500).json({ error: 'Failed to update interview' });
    }
};
exports.updateInterview = updateInterview;
const submitInterviewScorecard = async (req, res) => {
    var _a, _b, _c;
    try {
        const wsId = req.workspace.id;
        const { id } = req.params;
        const { scores, notes } = req.body;
        if (!(0, db_1.isUuid)(id))
            return res.status(400).json({ error: 'Invalid interview id' });
        const { data: interview, error: fetchErr } = await db_1.supabaseAdmin
            .from('interviews')
            .select('*')
            .eq('id', id)
            .eq('workspace_id', wsId)
            .maybeSingle();
        if (fetchErr)
            throw fetchErr;
        if (!interview)
            return res.status(404).json({ error: 'Interview not found' });
        // Persist scorecard onto job_candidates.tracking.scorecards if linked
        if (interview.job_id && interview.candidate_filename) {
            const { data: cand } = await db_1.supabaseAdmin
                .from('job_candidates')
                .select('tracking')
                .eq('job_id', interview.job_id)
                .eq('filename', interview.candidate_filename)
                .maybeSingle();
            if (cand) {
                const tracking = cand.tracking || {};
                const scorecards = Array.isArray(tracking.scorecards) ? tracking.scorecards : [];
                const avgScore = scores
                    ? Object.values(scores).reduce((a, b) => a + Number(b), 0) / Math.max(1, Object.values(scores).length)
                    : 4;
                scorecards.unshift({
                    id: `sc_${Date.now()}`,
                    interviewId: id,
                    interviewerId: req.user.uid,
                    interviewerName: ((_b = (_a = req.user) === null || _a === void 0 ? void 0 : _a.email) === null || _b === void 0 ? void 0 : _b.split('@')[0]) || interview.interviewer_name,
                    stage: interview.stage,
                    scores: scores || {},
                    overallScore: Number(avgScore.toFixed(1)),
                    notes: notes || '',
                    submittedAt: new Date().toISOString(),
                });
                await db_1.supabaseAdmin
                    .from('job_candidates')
                    .update({ tracking: { ...tracking, scorecards } })
                    .eq('job_id', interview.job_id)
                    .eq('filename', interview.candidate_filename);
            }
        }
        const { data: updated, error: updErr } = await db_1.supabaseAdmin
            .from('interviews')
            .update({
            status: 'completed',
            scorecard_submitted: true,
            recruiter_notes: notes || interview.recruiter_notes,
        })
            .eq('id', id)
            .eq('workspace_id', wsId)
            .select('*')
            .single();
        if (updErr)
            throw updErr;
        await (0, audit_1.recordAuditLog)({
            workspaceId: wsId,
            actorId: req.user.uid,
            actorEmail: (_c = req.user) === null || _c === void 0 ? void 0 : _c.email,
            action: 'interview.scorecard_submitted',
            targetType: 'interview',
            targetId: id,
            metadata: { scores },
        });
        res.status(200).json(updated);
    }
    catch (err) {
        console.error('Error submitting interview scorecard:', err);
        res.status(500).json({ error: 'Failed to submit scorecard' });
    }
};
exports.submitInterviewScorecard = submitInterviewScorecard;
