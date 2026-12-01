import type { Response } from 'express';
import { supabaseAdmin, isUuid, httpStatusForDbError } from '../db';
import type { WorkspaceRequest } from '../middlewares/workspaceMiddleware';
import { recordAuditLog } from '../utils/audit';
import { sendEmail, renderEmailLayout } from '../utils/email';

export const listInterviews = async (req: WorkspaceRequest, res: Response) => {
  try {
    const wsId = req.workspace!.id;
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;

    let query = supabaseAdmin
      .from('interviews')
      .select('*, job:jobs(title)')
      .eq('workspace_id', wsId)
      .order('scheduled_for', { ascending: true });

    if (status && status !== 'all') {
      query = query.eq('status', status);
    }

    const { data, error } = await query;
    if (error) throw error;

    const interviews = (data ?? []).map((row: any) => ({
      id: row.id,
      jobId: row.job_id,
      jobTitle: row.job?.title || 'Open Role',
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
    }));

    res.status(200).json(interviews);
  } catch (err) {
    console.error('Error listing interviews:', err);
    res.status(500).json({ error: 'Failed to load interviews' });
  }
};

export const createInterview = async (req: WorkspaceRequest, res: Response) => {
  try {
    const wsId = req.workspace!.id;
    const {
      jobId,
      candidateId,
      candidateName,
      candidateEmail,
      candidateFilename,
      stage,
      scheduledFor,
      durationMinutes,
      interviewerName,
      interviewerRole,
      meetingUrl,
      recruiterNotes,
      sendInviteEmail,
    } = req.body as Record<string, any>;

    if (!jobId || !isUuid(jobId) || !candidateName || !candidateEmail || !stage || !scheduledFor) {
      return res.status(400).json({
        error: 'jobId, candidateName, candidateEmail, stage, and scheduledFor are required',
      });
    }

    const { data: job } = await supabaseAdmin
      .from('jobs')
      .select('id, title')
      .eq('id', jobId)
      .eq('workspace_id', wsId)
      .maybeSingle();

    if (!job) return res.status(404).json({ error: 'Job not found in workspace' });

    const { data: created, error } = await supabaseAdmin
      .from('interviews')
      .insert({
        workspace_id: wsId,
        job_id: jobId,
        candidate_id: candidateId && isUuid(candidateId) ? candidateId : null,
        candidate_name: candidateName,
        candidate_email: candidateEmail,
        candidate_filename: candidateFilename || null,
        stage,
        scheduled_for: new Date(scheduledFor).toISOString(),
        duration_minutes: Number(durationMinutes) || 45,
        interviewer_id: req.user!.uid,
        interviewer_name: interviewerName || req.user?.email?.split('@')[0] || 'Interviewer',
        interviewer_role: interviewerRole || 'Hiring Team',
        meeting_url: meetingUrl || null,
        recruiter_notes: recruiterNotes || null,
        status: 'scheduled',
      })
      .select('*')
      .single();

    if (error) throw error;

    if (candidateId && isUuid(candidateId)) {
      const { data: cand } = await supabaseAdmin
        .from('job_candidates')
        .select('tracking')
        .eq('id', candidateId)
        .maybeSingle();
      await supabaseAdmin
        .from('job_candidates')
        .update({ tracking: { ...(cand?.tracking || {}), status: 'interview_scheduled' } })
        .eq('id', candidateId);
    }

    if (sendInviteEmail) {
      await sendEmail({
        to: candidateEmail,
        subject: `Interview Scheduled: ${job.title} at ${req.workspace!.name}`,
        html: renderEmailLayout(
          `Interview Confirmed — ${stage}`,
          `<p>Hi ${candidateName},</p>
           <p>Your <strong>${stage}</strong> interview for <strong>${job.title}</strong> at <strong>${req.workspace!.name}</strong> is scheduled for <strong>${new Date(created.scheduled_for).toLocaleString()}</strong> (${created.duration_minutes} mins).</p>
           ${meetingUrl ? `<p><a href="${meetingUrl}" style="background:#18181b;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;display:inline-block;">Join Meeting</a></p>` : ''}`
        ),
      }).catch((e) => console.error('Interview email error:', e));
    }

    await recordAuditLog({
      workspaceId: wsId,
      actorId: req.user!.uid,
      actorEmail: req.user?.email,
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
  } catch (err) {
    const status = httpStatusForDbError(err);
    if (status) return res.status(status).json({ error: 'Invalid interview payload' });
    console.error('Error creating interview:', err);
    res.status(500).json({ error: 'Failed to schedule interview' });
  }
};

export const updateInterview = async (req: WorkspaceRequest, res: Response) => {
  try {
    const wsId = req.workspace!.id;
    const { id } = req.params;
    if (!isUuid(id)) return res.status(400).json({ error: 'Invalid interview id' });

    const allowed = ['status', 'scheduled_for', 'meeting_url', 'recruiter_notes', 'scorecard_submitted'];
    const updates: Record<string, unknown> = {};
    for (const key of allowed) {
      if (key in req.body) updates[key] = req.body[key];
    }

    const { data, error } = await supabaseAdmin
      .from('interviews')
      .update(updates)
      .eq('id', id)
      .eq('workspace_id', wsId)
      .select('*')
      .maybeSingle();

    if (error) throw error;
    if (!data) return res.status(404).json({ error: 'Interview not found' });

    res.status(200).json(data);
  } catch (err) {
    console.error('Error updating interview:', err);
    res.status(500).json({ error: 'Failed to update interview' });
  }
};

export const submitInterviewScorecard = async (req: WorkspaceRequest, res: Response) => {
  try {
    const wsId = req.workspace!.id;
    const { id } = req.params;
    const { scores, notes } = req.body as { scores?: Record<string, number>; notes?: string };
    if (!isUuid(id)) return res.status(400).json({ error: 'Invalid interview id' });

    const { data: interview, error: fetchErr } = await supabaseAdmin
      .from('interviews')
      .select('*')
      .eq('id', id)
      .eq('workspace_id', wsId)
      .maybeSingle();

    if (fetchErr) throw fetchErr;
    if (!interview) return res.status(404).json({ error: 'Interview not found' });

    // Persist scorecard onto job_candidates.tracking.scorecards if linked
    if (interview.job_id && interview.candidate_filename) {
      const { data: cand } = await supabaseAdmin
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
          interviewerId: req.user!.uid,
          interviewerName: req.user?.email?.split('@')[0] || interview.interviewer_name,
          stage: interview.stage,
          scores: scores || {},
          overallScore: Number(avgScore.toFixed(1)),
          notes: notes || '',
          submittedAt: new Date().toISOString(),
        });
        await supabaseAdmin
          .from('job_candidates')
          .update({ tracking: { ...tracking, scorecards } })
          .eq('job_id', interview.job_id)
          .eq('filename', interview.candidate_filename);
      }
    }

    const { data: updated, error: updErr } = await supabaseAdmin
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

    if (updErr) throw updErr;

    await recordAuditLog({
      workspaceId: wsId,
      actorId: req.user!.uid,
      actorEmail: req.user?.email,
      action: 'interview.scorecard_submitted',
      targetType: 'interview',
      targetId: id,
      metadata: { scores },
    });

    res.status(200).json(updated);
  } catch (err) {
    console.error('Error submitting interview scorecard:', err);
    res.status(500).json({ error: 'Failed to submit scorecard' });
  }
};
