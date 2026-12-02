"use client"

import { useState, useMemo, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import {
  Calendar,
  Clock,
  Video,
  User,
  CheckCircle2,
  AlertCircle,
  FileText,
  ExternalLink,
  Shield,
  Eye,
  EyeOff,
  Plus,
  Search,
  Filter,
  Sparkles,
  Link as LinkIcon,
  ChevronRight,
  MoreVertical,
  Star,
} from "lucide-react"

import { useAuth } from "@/context/auth-context"
import { useMediaQuery } from "@/hooks/use-media-query"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { DashboardShell } from "@/components/dashboard-shell"
import { DashboardHeader } from "@/components/dashboard-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { toast } from "sonner"
import apiClient from "@/lib/api-client"

interface InterviewSession {
  id: string
  candidateName: string
  candidateEmail: string
  jobTitle: string
  jobId: string
  candidateFilename: string
  stage: "Screening Call" | "Technical Deep-Dive" | "System Architecture" | "Behavioral & Culture" | "Final Debrief"
  scheduledFor: string
  durationMinutes: number
  interviewerName: string
  interviewerRole: string
  meetingUrl: string
  status: "scheduled" | "needs_scorecard" | "completed" | "cancelled"
  scorecardSubmitted: boolean
  candidateSalary?: string
  recruiterNotes?: string
}

export default function InterviewsPage() {
  const { user, activeWorkspace } = useAuth()
  const router = useRouter()
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const isMobile = useMediaQuery("(max-width: 768px)")

  const [interviews, setInterviews] = useState<InterviewSession[]>([])
  const [jobsList, setJobsList] = useState<Array<{ _id: string; title: string }>>([])
  const [isLoading, setIsLoading] = useState(true)
  const [interviewerMode, setInterviewerMode] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [activeTab, setActiveTab] = useState<"all" | "today" | "needs_scorecard">("all")

  // Schedule Interview Modal State
  const [isScheduleOpen, setIsScheduleOpen] = useState(false)
  const [schedJobId, setSchedJobId] = useState("")
  const [schedCandidateName, setSchedCandidateName] = useState("")
  const [schedCandidateEmail, setSchedCandidateEmail] = useState("")
  const [schedStage, setSchedStage] = useState<InterviewSession["stage"]>("Technical Deep-Dive")
  const [schedDate, setSchedDate] = useState("")
  const [schedMeetingUrl, setSchedMeetingUrl] = useState("")
  const [schedSendEmail, setSchedSendEmail] = useState(true)
  const [isScheduling, setIsScheduling] = useState(false)

  useEffect(() => {
    if (!user || !activeWorkspace) return
    setIsLoading(true)
    Promise.all([apiClient.interviews.list(), apiClient.jobs.getAll()])
      .then(([intRes, jobsRes]) => {
        setInterviews(Array.isArray(intRes) ? (intRes as InterviewSession[]) : [])
        const jobs = Array.isArray(jobsRes) ? (jobsRes as Array<{ _id: string; title: string }>) : []
        setJobsList(jobs)
        if (jobs[0]?._id) setSchedJobId(jobs[0]._id)
      })
      .catch((err) => {
        console.error("Failed to load interviews:", err)
        toast.error("Failed to load interviews")
      })
      .finally(() => setIsLoading(false))
  }, [user, activeWorkspace])

  // Booking Link State
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false)
  const [bookingLink, setBookingLink] = useState("https://cal.com/hirenexa/engineering-screen")
  const [bookingDuration, setBookingDuration] = useState("45")

  // Scorecard Quick Modal
  const [selectedInterviewForScorecard, setSelectedInterviewForScorecard] = useState<InterviewSession | null>(null)
  const [scoreValues, setScoreValues] = useState<{ [key: string]: number }>({
    technicalChops: 4,
    problemSolving: 5,
    communication: 4,
    cultureAlignment: 5,
  })
  const [scoreNotes, setScoreNotes] = useState("")

  const filteredInterviews = useMemo(() => {
    return interviews.filter((item) => {
      const matchesSearch =
        item.candidateName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.jobTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.interviewerName.toLowerCase().includes(searchQuery.toLowerCase())

      if (!matchesSearch) return false

      if (activeTab === "today") {
        return item.scheduledFor.toLowerCase().includes("today")
      }
      if (activeTab === "needs_scorecard") {
        return item.status === "needs_scorecard"
      }
      return true
    })
  }, [interviews, searchQuery, activeTab])

  const pendingScorecardsCount = useMemo(() => {
    return interviews.filter((i) => i.status === "needs_scorecard").length
  }, [interviews])

  const handleScorecardSubmit = async () => {
    if (!selectedInterviewForScorecard) return

    try {
      await apiClient.interviews.submitScorecard(selectedInterviewForScorecard.id, {
        scores: scoreValues,
        notes: scoreNotes,
      })

      setInterviews((prev) =>
        prev.map((item) =>
          item.id === selectedInterviewForScorecard.id
            ? { ...item, status: "completed", scorecardSubmitted: true }
            : item
        )
      )

      toast.success(`Scorecard submitted for ${selectedInterviewForScorecard.candidateName}`)
      setSelectedInterviewForScorecard(null)
      setScoreNotes("")
    } catch (err: any) {
      toast.error(err?.message || "Failed to submit scorecard")
    }
  }

  const handleCopyBookingLink = () => {
    navigator.clipboard.writeText(bookingLink)
    toast.success("Self-serve booking link copied to clipboard!")
  }

  const handleScheduleInterview = async () => {
    if (!schedJobId || !schedCandidateName.trim() || !schedCandidateEmail.trim() || !schedDate) {
      toast.error("Please fill in job, candidate name, email, and date/time")
      return
    }
    setIsScheduling(true)
    try {
      const created = (await apiClient.interviews.create({
        jobId: schedJobId,
        candidateName: schedCandidateName.trim(),
        candidateEmail: schedCandidateEmail.trim(),
        stage: schedStage,
        scheduledFor: new Date(schedDate).toISOString(),
        durationMinutes: 45,
        meetingUrl: schedMeetingUrl.trim() || undefined,
        sendInviteEmail: schedSendEmail,
      })) as InterviewSession

      setInterviews((prev) => [created, ...prev])
      toast.success(`Interview scheduled with ${schedCandidateName}`)
      setIsScheduleOpen(false)
      setSchedCandidateName("")
      setSchedCandidateEmail("")
      setSchedMeetingUrl("")
    } catch (err: any) {
      toast.error(err?.message || "Failed to schedule interview")
    } finally {
      setIsScheduling(false)
    }
  }

  return (
    <div className="flex min-h-screen bg-background">
      <DashboardSidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <main
        className={`flex-1 transition-all duration-200 ${
          isMobile ? "ml-0" : isSidebarOpen ? "ml-64" : "ml-[4.5rem]"
        }`}
      >
        <DashboardShell>
          {/* Header */}
          <DashboardHeader
            heading="Interview Hub"
            text="Manage panel evaluations, self-serve scheduling links, and rubric scorecards."
          >
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Interviewer Mode Blind Screening Switch */}
              <Button
                variant={interviewerMode ? "default" : "outline"}
                size="sm"
                className="gap-2 text-xs"
                onClick={() => {
                  setInterviewerMode(!interviewerMode)
                  toast.info(
                    !interviewerMode
                      ? "Interviewer Mode activated: Candidate compensation & confidential notes are masked."
                      : "Recruiter Mode activated: Full access to candidate notes & compensation."
                  )
                }}
              >
                {interviewerMode ? <EyeOff size={14} /> : <Eye size={14} />}
                {interviewerMode ? "Interviewer Mode (Masked)" : "Recruiter View (Full)"}
              </Button>

              <Button
                variant="outline"
                size="sm"
                className="gap-2 text-xs"
                onClick={() => setIsBookingModalOpen(true)}
              >
                <LinkIcon size={14} />
                Booking Link
              </Button>

              <Button
                size="sm"
                className="gap-2 text-xs"
                onClick={() => setIsScheduleOpen(true)}
              >
                <Plus size={14} />
                Schedule Interview
              </Button>
            </div>
          </DashboardHeader>

          {/* Quick Metrics */}
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <Card className="border border-border/80">
              <CardContent className="p-4">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Scheduled This Week</span>
                  <Calendar size={15} className="text-primary" />
                </div>
                <div className="mt-2 text-2xl font-semibold">
                  {interviews.filter((i) => i.status === "scheduled").length}
                </div>
                <div className="mt-1 text-[11px] text-muted-foreground">Synchronized with team calendars</div>
              </CardContent>
            </Card>

            <Card className={`border ${pendingScorecardsCount > 0 ? "border-amber-500/50 bg-amber-500/5" : "border-border/80"}`}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Scorecards Pending</span>
                  <AlertCircle size={15} className="text-amber-500" />
                </div>
                <div className="mt-2 text-2xl font-semibold text-amber-600 dark:text-amber-400">
                  {pendingScorecardsCount}
                </div>
                <div className="mt-1 text-[11px] text-muted-foreground">Evaluations needing debrief input</div>
              </CardContent>
            </Card>

            <Card className="border border-border/80">
              <CardContent className="p-4">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Completed Reviews</span>
                  <CheckCircle2 size={15} className="text-emerald-500" />
                </div>
                <div className="mt-2 text-2xl font-semibold">
                  {interviews.filter((i) => i.status === "completed").length}
                </div>
                <div className="mt-1 text-[11px] text-muted-foreground">With submitted rubrics</div>
              </CardContent>
            </Card>
          </div>

          {/* Filter Bar & Tabs */}
          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <Tabs
              value={activeTab}
              onValueChange={(val) => setActiveTab(val as any)}
              className="w-full sm:w-auto"
            >
              <TabsList className="grid grid-cols-3 w-full sm:w-[360px]">
                <TabsTrigger value="all" className="text-xs">
                  All ({interviews.length})
                </TabsTrigger>
                <TabsTrigger value="today" className="text-xs">
                  Today
                </TabsTrigger>
                <TabsTrigger value="needs_scorecard" className="text-xs">
                  Needs Scorecard {pendingScorecardsCount > 0 && `(${pendingScorecardsCount})`}
                </TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="relative w-full sm:w-72">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search candidate, role, or panelist..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 text-xs h-9"
              />
            </div>
          </div>

          {/* Interviews List */}
          <div className="mt-4 space-y-3">
            {filteredInterviews.length === 0 ? (
              <Card className="border-dashed p-8 text-center">
                <p className="text-xs text-muted-foreground">No interview sessions found matching your criteria.</p>
              </Card>
            ) : (
              filteredInterviews.map((session) => (
                <Card
                  key={session.id}
                  className="transition-all hover:border-border hover:shadow-xs border border-border/80"
                >
                  <CardContent className="p-5">
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                      {/* Candidate & Role Info */}
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-foreground">
                            {session.candidateName}
                          </span>
                          <Badge variant="outline" className="text-[10px] font-medium">
                            {session.stage}
                          </Badge>
                          {session.status === "needs_scorecard" && (
                            <Badge className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30 text-[10px]">
                              Scorecard Required
                            </Badge>
                          )}
                          {session.status === "completed" && (
                            <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 text-[10px]">
                              Scorecard Submitted
                            </Badge>
                          )}
                        </div>

                        <div className="text-xs text-muted-foreground flex items-center gap-2">
                          <span>{session.jobTitle}</span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <User size={12} /> {session.interviewerName} ({session.interviewerRole})
                          </span>
                        </div>

                        {/* Recruiter vs Interviewer Mode Visibility */}
                        {!interviewerMode ? (
                          <div className="mt-2 flex flex-wrap items-center gap-4 text-[11px] text-muted-foreground">
                            {session.candidateSalary && (
                              <span>
                                Target Comp: <strong className="text-foreground">{session.candidateSalary}</strong>
                              </span>
                            )}
                            {session.recruiterNotes && (
                              <span className="italic truncate max-w-md">
                                "{session.recruiterNotes}"
                              </span>
                            )}
                          </div>
                        ) : (
                          <div className="mt-2 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                            <Shield size={12} className="text-primary" />
                            <span>Interviewer focus: evaluate technical rubric criteria & behavioral alignment.</span>
                          </div>
                        )}
                      </div>

                      {/* Time & Meeting */}
                      <div className="flex flex-col md:items-end gap-1.5 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1.5 font-medium text-foreground">
                          <Clock size={13} className="text-primary" />
                          <span>{session.scheduledFor} ({session.durationMinutes}m)</span>
                        </div>
                        <a
                          href={session.meetingUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] text-primary hover:underline"
                        >
                          <Video size={12} />
                          Join Meeting Call <ExternalLink size={10} />
                        </a>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2 pt-2 md:pt-0">
                        {session.status === "needs_scorecard" ? (
                          <Button
                            size="sm"
                            className="h-8 gap-1.5 text-xs bg-amber-600 hover:bg-amber-700 text-white font-medium shadow-xs"
                            onClick={() => setSelectedInterviewForScorecard(session)}
                          >
                            <Star size={13} className="fill-current" />
                            Submit Scorecard
                          </Button>
                        ) : session.scorecardSubmitted ? (
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-8 gap-1.5 text-xs text-emerald-600 dark:text-emerald-400"
                            onClick={() => setSelectedInterviewForScorecard(session)}
                          >
                            <CheckCircle2 size={13} />
                            View Scorecard
                          </Button>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-8 gap-1.5 text-xs"
                            onClick={() => setSelectedInterviewForScorecard(session)}
                          >
                            <FileText size={13} />
                            Prep & Rubric
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          {/* Booking Link Settings Modal */}
          <Dialog open={isBookingModalOpen} onOpenChange={setIsBookingModalOpen}>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-base">
                  <LinkIcon size={16} className="text-primary" />
                  Self-Serve Candidate Scheduling
                </DialogTitle>
                <DialogDescription className="text-xs">
                  Connect your calendar (Cal.com, Calendly, or Google Calendar) to allow candidates to pick an open slot.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-2 text-xs">
                <div>
                  <label className="font-medium text-foreground block mb-1">Your Booking Link</label>
                  <Input
                    value={bookingLink}
                    onChange={(e) => setBookingLink(e.target.value)}
                    className="text-xs"
                    placeholder="https://cal.com/your-name/30min"
                  />
                  <span className="text-[10px] text-muted-foreground mt-1 block">
                    This link is automatically embedded into interview invitation email templates.
                  </span>
                </div>

                <div>
                  <label className="font-medium text-foreground block mb-1">Default Slot Duration</label>
                  <select
                    value={bookingDuration}
                    onChange={(e) => setBookingDuration(e.target.value)}
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs"
                  >
                    <option value="30">30 minutes (Screening)</option>
                    <option value="45">45 minutes (Technical / Behavioral)</option>
                    <option value="60">60 minutes (System Design / Final)</option>
                  </select>
                </div>
              </div>

              <DialogFooter className="gap-2 sm:gap-0">
                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs"
                  onClick={handleCopyBookingLink}
                >
                  Copy Link
                </Button>
                <Button
                  size="sm"
                  className="text-xs"
                  onClick={() => {
                    toast.success("Booking preferences updated")
                    setIsBookingModalOpen(false)
                  }}
                >
                  Save Settings
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Quick Scorecard Evaluation Modal */}
          {selectedInterviewForScorecard && (
            <Dialog
              open={Boolean(selectedInterviewForScorecard)}
              onOpenChange={(open) => !open && setSelectedInterviewForScorecard(null)}
            >
              <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                  <DialogTitle className="text-base flex items-center gap-2">
                    <Star size={16} className="text-amber-500 fill-amber-500" />
                    Panel Evaluation: {selectedInterviewForScorecard.candidateName}
                  </DialogTitle>
                  <DialogDescription className="text-xs">
                    {selectedInterviewForScorecard.stage} • {selectedInterviewForScorecard.jobTitle}
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-2 text-xs">
                  <div className="space-y-3 rounded-lg border border-border/80 bg-muted/30 p-3.5">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Rubric Scoring Criteria (1 - 5)
                    </div>

                    {[
                      { key: "technicalChops", label: "Core Competency & Technical Depth" },
                      { key: "problemSolving", label: "Problem Solving & Analytical Clarity" },
                      { key: "communication", label: "Communication & Collaboration" },
                      { key: "cultureAlignment", label: "Values & Growth Mindset" },
                    ].map((crit) => (
                      <div key={crit.key} className="flex items-center justify-between">
                        <span className="font-medium text-foreground">{crit.label}</span>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() =>
                                setScoreValues((prev) => ({ ...prev, [crit.key]: star }))
                              }
                              className={`h-6 w-6 rounded text-xs font-semibold transition-colors ${
                                scoreValues[crit.key] >= star
                                  ? "bg-amber-500 text-white"
                                  : "bg-muted text-muted-foreground hover:bg-muted/80"
                              }`}
                            >
                              {star}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div>
                    <label className="font-medium text-foreground block mb-1">
                      Panelist Synthesis & Notes
                    </label>
                    <textarea
                      rows={3}
                      value={scoreNotes}
                      onChange={(e) => setScoreNotes(e.target.value)}
                      placeholder="Outline candidate strengths, red flags, and specific examples discussed during the session..."
                      className="w-full rounded-md border border-input bg-background p-2.5 text-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    />
                  </div>
                </div>

                <DialogFooter className="gap-2 sm:gap-0">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-xs"
                    onClick={() => setSelectedInterviewForScorecard(null)}
                  >
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    className="text-xs"
                    onClick={handleScorecardSubmit}
                  >
                    Save & Submit Evaluation
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}

          {/* Schedule Interview Modal */}
          <Dialog open={isScheduleOpen} onOpenChange={setIsScheduleOpen}>
            <DialogContent className="sm:max-w-[460px]">
              <DialogHeader>
                <DialogTitle>Schedule Interview</DialogTitle>
                <DialogDescription className="text-xs">
                  Book a panel round and optionally email the calendar link to the candidate.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-3 py-2 text-xs">
                <div>
                  <label className="font-medium block mb-1">Job Opening</label>
                  <select
                    value={schedJobId}
                    onChange={(e) => setSchedJobId(e.target.value)}
                    className="w-full h-9 rounded-md border border-input bg-background px-3 text-xs"
                  >
                    {jobsList.length === 0 ? (
                      <option value="">No active jobs — create a job first</option>
                    ) : (
                      jobsList.map((j) => (
                        <option key={j._id} value={j._id}>
                          {j.title}
                        </option>
                      ))
                    )}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-medium block mb-1">Candidate Name</label>
                    <Input
                      value={schedCandidateName}
                      onChange={(e) => setSchedCandidateName(e.target.value)}
                      placeholder="Aarav Sharma"
                      className="text-xs"
                    />
                  </div>
                  <div>
                    <label className="font-medium block mb-1">Candidate Email</label>
                    <Input
                      type="email"
                      value={schedCandidateEmail}
                      onChange={(e) => setSchedCandidateEmail(e.target.value)}
                      placeholder="aarav@example.com"
                      className="text-xs"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-medium block mb-1">Stage</label>
                    <select
                      value={schedStage}
                      onChange={(e) => setSchedStage(e.target.value as InterviewSession["stage"])}
                      className="w-full h-9 rounded-md border border-input bg-background px-3 text-xs"
                    >
                      <option value="Screening Call">Screening Call</option>
                      <option value="Technical Deep-Dive">Technical Deep-Dive</option>
                      <option value="System Architecture">System Architecture</option>
                      <option value="Behavioral & Culture">Behavioral &amp; Culture</option>
                      <option value="Final Debrief">Final Debrief</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-medium block mb-1">Date &amp; Time</label>
                    <Input
                      type="datetime-local"
                      value={schedDate}
                      onChange={(e) => setSchedDate(e.target.value)}
                      className="text-xs"
                    />
                  </div>
                </div>
                <div>
                  <label className="font-medium block mb-1">Meeting Link (optional)</label>
                  <Input
                    value={schedMeetingUrl}
                    onChange={(e) => setSchedMeetingUrl(e.target.value)}
                    placeholder="https://meet.google.com/..."
                    className="text-xs"
                  />
                </div>
                <label className="flex items-center gap-2 pt-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={schedSendEmail}
                    onChange={(e) => setSchedSendEmail(e.target.checked)}
                  />
                  <span>Send confirmation email to candidate</span>
                </label>
              </div>
              <DialogFooter>
                <Button variant="ghost" size="sm" onClick={() => setIsScheduleOpen(false)}>
                  Cancel
                </Button>
                <Button size="sm" onClick={handleScheduleInterview} disabled={isScheduling || jobsList.length === 0}>
                  {isScheduling ? "Scheduling..." : "Confirm Interview"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </DashboardShell>
      </main>
    </div>
  )
}
