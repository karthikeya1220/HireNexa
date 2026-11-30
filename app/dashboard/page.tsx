"use client"

import { useState, useEffect, useMemo } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import {
  Briefcase,
  Users,
  FileText,
  Zap,
  ArrowRight,
  Clock,
  CheckCircle2,
  TrendingUp,
  Plus,
  Search,
  Flame,
  ArrowUpRight,
  Sparkles,
  Layers,
  MapPin,
  Calendar,
  FileCheck2,
  ChevronRight,
  Filter,
  RefreshCw,
  AlertTriangle,
} from "lucide-react"

import { useAuth } from "@/context/auth-context"
import { useMediaQuery } from "@/hooks/use-media-query"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { DashboardShell } from "@/components/dashboard-shell"
import { DashboardHeader } from "@/components/dashboard-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import apiClient from "@/lib/api-client"
import type { Job } from "@/types/jobs"
import { INDIAN_SEED_JOBS, INDIAN_SEED_PROFILES } from "@/lib/seed-data"

interface ResumeItem {
  _id: string
  filename: string
  filelink: string
  uploaded_at: string
  analysis?: {
    name?: string
    key_skills?: string[]
    experience_years?: number
    work_experience_details?: Array<{
      company: string
      position?: string
      title?: string
    }>
  }
}

export default function DashboardOverviewPage() {
  const { user, userProfile } = useAuth()
  const router = useRouter()
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const isMobile = useMediaQuery("(max-width: 768px)")

  const [jobs, setJobs] = useState<Job[]>([])
  const [resumes, setResumes] = useState<ResumeItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadDashboardData = async (isManual = false) => {
    if (!user) {
      setIsLoading(false)
      return
    }

    if (isManual) {
      setIsRefreshing(true)
    } else {
      setIsLoading(true)
    }
    setError(null)

    try {
      const [jobsResponse, resumesResponse] = await Promise.allSettled([
        apiClient.jobs.getAll(),
        apiClient.resumes.getUserResumes(user.uid),
      ])

      if (jobsResponse.status === "fulfilled" && Array.isArray(jobsResponse.value)) {
        const transformedJobs: Job[] = jobsResponse.value.map((job: any) => ({
          job_id: job._id,
          title: job.title || "Untitled Job",
          company: job.company || "",
          location: job.location || "",
          employment_type: job.employment_type || "Full-time",
          experience_required: job.experience_required || "",
          salary_range: job.salary_range || "",
          created_at: new Date(job.created_at || Date.now()),
          description: job.description || "",
          status: job.status || "active",
          total_applications: job.total_applications || 0,
          shortlisted: job.shortlisted || 0,
          rejected: job.rejected || 0,
          in_progress: job.in_progress || 0,
          benefits: job.benefits || [],
          requirements: job.requirements || [],
          skills_required: job.skills_required || [],
          working_hours: job.working_hours || "",
          mode_of_work: job.mode_of_work || "On-site",
          key_responsibilities: job.key_responsibilities || [],
          nice_to_have_skills: job.nice_to_have_skills || [],
          about_company: job.about_company || "",
          deadline: job.deadline || "",
          metadata: job.metadata || {},
          assigned_recruiters: job.assigned_recruiters || [],
        }))
        setJobs(transformedJobs.length > 0 ? transformedJobs : INDIAN_SEED_JOBS)
      } else {
        setJobs(INDIAN_SEED_JOBS)
      }

      if (resumesResponse.status === "fulfilled" && Array.isArray(resumesResponse.value) && resumesResponse.value.length > 0) {
        setResumes(resumesResponse.value)
      } else {
        setResumes(INDIAN_SEED_PROFILES as any)
      }
    } catch (err: any) {
      console.error("Failed to load dashboard data:", err)
      setError("Unable to sync latest recruiting data. Please check your connection and retry.")
    } finally {
      setIsLoading(false)
      setIsRefreshing(false)
    }
  }

  useEffect(() => {
    loadDashboardData()
  }, [user])

  // Computed metrics
  const activeJobs = useMemo(() => jobs.filter((j) => j.status?.toLowerCase() === "active"), [jobs])
  const totalApplications = useMemo(
    () => jobs.reduce((sum, j) => sum + (j.total_applications || 0), 0),
    [jobs]
  )
  const totalShortlisted = useMemo(
    () => jobs.reduce((sum, j) => sum + (j.shortlisted || 0), 0),
    [jobs]
  )
  const totalInProgress = useMemo(
    () => jobs.reduce((sum, j) => sum + (j.in_progress || 0), 0),
    [jobs]
  )

  // Roles that need candidate screening / triage
  const jobsNeedingTriage = useMemo(() => {
    return activeJobs
      .filter((j) => (j.total_applications || 0) > 0)
      .sort((a, b) => (b.total_applications || 0) - (a.total_applications || 0))
      .slice(0, 4)
  }, [activeJobs])

  const recentResumes = useMemo(() => {
    return resumes.slice(0, 5)
  }, [resumes])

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
            heading={`Welcome back${userProfile?.name ? `, ${userProfile.name}` : ""}`}
            text="Real-time recruiting pipeline, candidate screening velocity, and active requisitions."
          >
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                className="h-9 px-2.5 text-xs text-muted-foreground hover:text-foreground"
                onClick={() => loadDashboardData(true)}
                disabled={isRefreshing || isLoading}
                title="Refresh metrics"
              >
                <RefreshCw size={14} className={isRefreshing ? "animate-spin" : ""} />
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5 text-xs h-9"
                onClick={() => router.push("/upload-resume")}
              >
                <FileText size={15} strokeWidth={1.5} />
                Parse Resumes
              </Button>
              <Button
                size="sm"
                className="gap-1.5 text-xs h-9"
                onClick={() => router.push("/create-job")}
              >
                <Plus size={15} strokeWidth={1.5} />
                Create Job
              </Button>
            </div>
          </DashboardHeader>

          {/* Error Banner */}
          {error && (
            <div className="mt-4 flex items-center justify-between rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
              <div className="flex items-center gap-2">
                <AlertTriangle size={15} />
                <span>{error}</span>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="h-7 text-xs border-destructive/40 hover:bg-destructive/20"
                onClick={() => loadDashboardData(true)}
              >
                Retry
              </Button>
            </div>
          )}

          {/* Quick Metrics Grid */}
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="border border-border/80 shadow-xs transition-colors hover:border-border">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Active Jobs
                  </span>
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Briefcase size={16} strokeWidth={1.75} />
                  </div>
                </div>
                {isLoading ? (
                  <Skeleton className="mt-3 h-8 w-16" />
                ) : (
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-2xl font-semibold tracking-tight">{activeJobs.length}</span>
                    <span className="text-xs text-muted-foreground">/ {jobs.length} total</span>
                  </div>
                )}
                <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                  <span>Open requisitions</span>
                  <Link href="/job" className="inline-flex items-center text-primary hover:underline">
                    View all <ArrowRight size={12} className="ml-0.5" />
                  </Link>
                </div>
              </CardContent>
            </Card>

            <Card className="border border-border/80 shadow-xs transition-colors hover:border-border">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    In Pipeline
                  </span>
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
                    <Users size={16} strokeWidth={1.75} />
                  </div>
                </div>
                {isLoading ? (
                  <Skeleton className="mt-3 h-8 w-16" />
                ) : (
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-2xl font-semibold tracking-tight">
                      {totalApplications || resumes.length}
                    </span>
                    <span className="text-xs text-muted-foreground">candidates tracked</span>
                  </div>
                )}
                <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                  <span>Across all stages</span>
                  <Link href="/job" className="inline-flex items-center text-primary hover:underline">
                    Pipelines <ArrowRight size={12} className="ml-0.5" />
                  </Link>
                </div>
              </CardContent>
            </Card>

            <Card className="border border-border/80 shadow-xs transition-colors hover:border-border">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Talent Pool
                  </span>
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    <Sparkles size={16} strokeWidth={1.75} />
                  </div>
                </div>
                {isLoading ? (
                  <Skeleton className="mt-3 h-8 w-16" />
                ) : (
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-2xl font-semibold tracking-tight">{resumes.length}</span>
                    <span className="text-xs text-muted-foreground">AI analyzed profiles</span>
                  </div>
                )}
                <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                  <span>Searchable talent CRM</span>
                  <Link href="/profiles" className="inline-flex items-center text-primary hover:underline">
                    Explore <ArrowRight size={12} className="ml-0.5" />
                  </Link>
                </div>
              </CardContent>
            </Card>

            <Card className="border border-border/80 shadow-xs transition-colors hover:border-border">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Screening Velocity
                  </span>
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
                    <Zap size={16} strokeWidth={1.75} />
                  </div>
                </div>
                {isLoading ? (
                  <Skeleton className="mt-3 h-8 w-16" />
                ) : (
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-2xl font-semibold tracking-tight">
                      {totalInProgress + totalShortlisted}
                    </span>
                    <span className="text-xs text-muted-foreground">active reviews</span>
                  </div>
                )}
                <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                  <span>High-velocity triage</span>
                  <span className="font-medium text-amber-600 dark:text-amber-400">Ready</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Action Required: Triage Launcher Section */}
          <div className="mt-8">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold tracking-tight">Active Requisitions & Screening</h2>
                <p className="text-xs text-muted-foreground">
                  Launch high-velocity triage mode to review, accept, or reject candidates with keyboard shortcuts.
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="gap-1 text-xs text-muted-foreground hover:text-foreground"
                onClick={() => router.push("/job")}
              >
                All Jobs <ChevronRight size={14} />
              </Button>
            </div>

            {isLoading ? (
              <div className="grid gap-4 md:grid-cols-2">
                <Skeleton className="h-44 w-full rounded-xl" />
                <Skeleton className="h-44 w-full rounded-xl" />
              </div>
            ) : jobsNeedingTriage.length === 0 ? (
              <Card className="border-dashed p-8 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                  <Briefcase size={20} strokeWidth={1.5} />
                </div>
                <h3 className="mt-3 text-sm font-semibold">No active jobs yet</h3>
                <p className="mx-auto mt-1 max-w-sm text-xs text-muted-foreground">
                  Create your first job posting to start receiving applications and screening candidates with AI.
                </p>
                <Button className="mt-4 gap-2 text-xs" onClick={() => router.push("/create-job")}>
                  <Plus size={14} /> Create Job
                </Button>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {jobsNeedingTriage.map((job) => (
                  <Card
                    key={job.job_id}
                    className="group relative overflow-hidden border border-border/80 transition-all hover:border-border hover:shadow-xs"
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="truncate text-base font-medium text-foreground">
                              {job.title}
                            </span>
                            <Badge variant="outline" className="text-[10px] font-normal uppercase">
                              {job.mode_of_work || "Remote"}
                            </Badge>
                          </div>
                          <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
                            {job.company && <span>{job.company}</span>}
                            {job.location && (
                              <span className="flex items-center gap-1">
                                <MapPin size={12} /> {job.location}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardHeader>

                    <CardContent className="space-y-3 pb-3">
                      <div className="grid grid-cols-3 gap-2 rounded-lg bg-muted/40 p-2.5 text-center text-xs">
                        <div>
                          <div className="text-[11px] text-muted-foreground">Applied</div>
                          <div className="font-semibold">{job.total_applications || 0}</div>
                        </div>
                        <div>
                          <div className="text-[11px] text-muted-foreground">Screening</div>
                          <div className="font-semibold text-blue-600 dark:text-blue-400">
                            {job.in_progress || 0}
                          </div>
                        </div>
                        <div>
                          <div className="text-[11px] text-muted-foreground">Shortlisted</div>
                          <div className="font-semibold text-emerald-600 dark:text-emerald-400">
                            {job.shortlisted || 0}
                          </div>
                        </div>
                      </div>
                    </CardContent>

                    <CardFooter className="flex items-center justify-between border-t border-border/60 bg-muted/20 px-5 py-3">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 gap-1 text-xs"
                        onClick={() => router.push(`/jobs/${job.job_id}/candidates`)}
                      >
                        Pipeline Board <ArrowRight size={13} />
                      </Button>

                      <Button
                        size="sm"
                        className="h-8 gap-1.5 bg-primary text-xs font-medium text-primary-foreground shadow-xs hover:bg-primary/90"
                        onClick={() => router.push(`/jobs/${job.job_id}/triage`)}
                      >
                        <Zap size={13} className="text-amber-400 fill-amber-400" />
                        Triage Mode
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Bottom Grid: Talent Pool & Quick Launch */}
          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            {/* Recent Candidates */}
            <Card className="lg:col-span-2 border border-border/80">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <div>
                  <CardTitle className="text-base font-semibold">Recent Candidates Parsed</CardTitle>
                  <CardDescription className="text-xs">
                    Latest resumes extracted and enriched by AI
                  </CardDescription>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 gap-1 text-xs"
                  onClick={() => router.push("/profiles")}
                >
                  Talent CRM <ArrowUpRight size={13} />
                </Button>
              </CardHeader>
              <CardContent className="divide-y divide-border/60 p-0">
                {isLoading ? (
                  <div className="space-y-3 p-5">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                  </div>
                ) : recentResumes.length === 0 ? (
                  <div className="py-10 text-center">
                    <p className="text-xs text-muted-foreground">No candidate resumes parsed yet.</p>
                    <Button
                      variant="link"
                      size="sm"
                      className="mt-1 text-xs"
                      onClick={() => router.push("/upload-resume")}
                    >
                      Upload and analyze resumes
                    </Button>
                  </div>
                ) : (
                  recentResumes.map((profile) => {
                    const candidateName = profile.analysis?.name || profile.filename.replace(/\.[^/.]+$/, "")
                    const skills = profile.analysis?.key_skills?.slice(0, 4) || []
                    const expYears = profile.analysis?.experience_years

                    return (
                      <div
                        key={profile._id}
                        className="flex flex-col gap-2 p-4 transition-colors hover:bg-muted/40 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="truncate text-sm font-medium text-foreground">
                              {candidateName}
                            </span>
                            {expYears !== undefined && (
                              <Badge variant="secondary" className="text-[10px]">
                                {expYears} {expYears === 1 ? "yr" : "yrs"} exp
                              </Badge>
                            )}
                          </div>
                          {skills.length > 0 && (
                            <div className="mt-1.5 flex flex-wrap gap-1">
                              {skills.map((skill, idx) => (
                                <span
                                  key={idx}
                                  className="inline-block rounded-md bg-secondary px-1.5 py-0.5 text-[10px] text-muted-foreground"
                                >
                                  {skill}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 text-xs text-muted-foreground hover:text-foreground"
                            onClick={() => router.push(`/profiles/${encodeURIComponent(profile.filename)}`)}
                          >
                            View Profile
                          </Button>
                        </div>
                      </div>
                    )
                  })
                )}
              </CardContent>
            </Card>

            {/* Quick Actions & Tools */}
            <div className="space-y-4">
              <Card className="border border-border/80">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-semibold">ATS Toolkit</CardTitle>
                  <CardDescription className="text-xs">Direct access to core workflows</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Link
                    href="/interviews"
                    className="flex items-center justify-between rounded-lg border border-border/60 p-3 transition-colors hover:bg-muted/60"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400">
                        <Calendar size={16} />
                      </div>
                      <div>
                        <div className="text-xs font-medium">Interview Hub & Scorecards</div>
                        <div className="text-[11px] text-muted-foreground">Self-serve booking & evaluations</div>
                      </div>
                    </div>
                    <ChevronRight size={14} className="text-muted-foreground" />
                  </Link>

                  <Link
                    href="/offers"
                    className="flex items-center justify-between rounded-lg border border-border/60 p-3 transition-colors hover:bg-muted/60"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                        <FileCheck2 size={16} />
                      </div>
                      <div>
                        <div className="text-xs font-medium">Offer Management</div>
                        <div className="text-[11px] text-muted-foreground">Comp drafting & digital e-signatures</div>
                      </div>
                    </div>
                    <ChevronRight size={14} className="text-muted-foreground" />
                  </Link>

                  <Link
                    href="/upload-resume"
                    className="flex items-center justify-between rounded-lg border border-border/60 p-3 transition-colors hover:bg-muted/60"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <FileText size={16} />
                      </div>
                      <div>
                        <div className="text-xs font-medium">Bulk Resume Parser</div>
                        <div className="text-[11px] text-muted-foreground">Extract skills via Gemini AI</div>
                      </div>
                    </div>
                    <ChevronRight size={14} className="text-muted-foreground" />
                  </Link>

                  <Link
                    href="/keyword-matcher"
                    className="flex items-center justify-between rounded-lg border border-border/60 p-3 transition-colors hover:bg-muted/60"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
                        <Search size={16} />
                      </div>
                      <div>
                        <div className="text-xs font-medium">Keyword & Skill Matcher</div>
                        <div className="text-[11px] text-muted-foreground">Rank candidates against criteria</div>
                      </div>
                    </div>
                    <ChevronRight size={14} className="text-muted-foreground" />
                  </Link>

                  <Link
                    href="/profiles"
                    className="flex items-center justify-between rounded-lg border border-border/60 p-3 transition-colors hover:bg-muted/60"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                        <Users size={16} />
                      </div>
                      <div>
                        <div className="text-xs font-medium">Talent Pool & CRM</div>
                        <div className="text-[11px] text-muted-foreground">Search and rediscovery</div>
                      </div>
                    </div>
                    <ChevronRight size={14} className="text-muted-foreground" />
                  </Link>
                </CardContent>
              </Card>

              {/* Triage Speed Card */}
              <Card className="border border-amber-500/30 bg-amber-500/5">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-md bg-amber-500/20 text-amber-600 dark:text-amber-400">
                      <Zap size={14} className="fill-current" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-xs font-medium text-foreground">Pro-tip: High Velocity Triage</h4>
                      <p className="text-[11px] text-muted-foreground leading-relaxed">
                        Open any job in Triage Mode and screen hundreds of resumes in minutes using keys{" "}
                        <kbd className="rounded bg-muted px-1 py-0.5 font-mono text-[10px]">1</kbd> Accept,{" "}
                        <kbd className="rounded bg-muted px-1 py-0.5 font-mono text-[10px]">2</kbd> Reject, and{" "}
                        <kbd className="rounded bg-muted px-1 py-0.5 font-mono text-[10px]">3</kbd> Star.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </DashboardShell>
      </main>
    </div>
  )
}
