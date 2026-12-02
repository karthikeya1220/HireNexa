"use client"

import { useState, useEffect } from "react"
import {
  Building,
  Users,
  CreditCard,
  Shield,
  Check,
  Zap,
  Plus,
  Mail,
  Trash2,
  Sparkles,
  ArrowRight,
  ExternalLink,
  Crown,
  Key,
  Globe,
  Sliders,
} from "lucide-react"

import { useAuth } from "@/context/auth-context"
import { useMediaQuery } from "@/hooks/use-media-query"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { DashboardShell } from "@/components/dashboard-shell"
import { DashboardHeader } from "@/components/dashboard-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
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

interface TeamMember {
  id: string
  name: string
  email: string
  role: "admin" | "recruiter" | "hiring_manager" | "interviewer"
  department: string
  addedAt: string
}

const INITIAL_TEAM: TeamMember[] = [
  {
    id: "tm-1",
    name: "Karthik Subramanian",
    email: "karthik.s@kalyantech.in",
    role: "admin",
    department: "Engineering Leadership",
    addedAt: "Aug 2025",
  },
  {
    id: "tm-2",
    name: "Aditi Sen",
    email: "aditi.sen@kalyantech.in",
    role: "recruiter",
    department: "Talent Acquisition (HSR Layout)",
    addedAt: "Oct 2025",
  },
  {
    id: "tm-3",
    name: "Deepak Choudhary",
    email: "deepak.c@kalyantech.in",
    role: "hiring_manager",
    department: "Payments & Core Platform",
    addedAt: "Dec 2025",
  },
  {
    id: "tm-4",
    name: "Priya Patel",
    email: "priya.p@kalyantech.in",
    role: "interviewer",
    department: "Distributed Systems Pod",
    addedAt: "Jan 2026",
  },
]

export default function SettingsPage() {
  const { user, activeWorkspace, refreshWorkspaces } = useAuth()
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const isMobile = useMediaQuery("(max-width: 768px)")

  const [activeTab, setActiveTab] = useState("workspace")

  // Workspace Profile State
  const [companyName, setCompanyName] = useState("")
  const [workspaceSlug, setWorkspaceSlug] = useState("")
  const [companyDomain, setCompanyDomain] = useState("")
  const [companySize, setCompanySize] = useState("10-50")

  // Team & RBAC State
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([])
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false)
  const [inviteEmail, setInviteEmail] = useState("")
  const [inviteName, setInviteName] = useState("")
  const [inviteRole, setInviteRole] = useState<TeamMember["role"]>("recruiter")
  const [inviteDept, setInviteDept] = useState("Engineering")

  // Subscription & Usage State
  const [currentPlan, setCurrentPlan] = useState<"starter" | "growth" | "enterprise">("starter")
  const [billingCycle, setBillingCycle] = useState<"monthly" | "annually">("annually")
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false)
  const [selectedPlanForUpgrade, setSelectedPlanForUpgrade] = useState<string>("enterprise")
  const [usage, setUsage] = useState({ activeJobs: 0, seats: 1, aiCreditsUsed: 0 })
  const [limits, setLimits] = useState({ seats: 1, activeJobs: 2, aiCreditsPerMonth: 50 })
  const [auditLogs, setAuditLogs] = useState<Array<{ id: string; actor_email?: string; action: string; target_type: string; created_at: string }>>([])

  useEffect(() => {
    if (!user || !activeWorkspace) return
    apiClient.workspaces
      .getCurrent()
      .then((ws: any) => {
        setCompanyName(ws.name || "")
        setWorkspaceSlug(ws.slug || "")
        setCompanyDomain(ws.domain || "")
        setCompanySize(ws.company_size || "10-50")
        if (ws.plan) setCurrentPlan(ws.plan)
        if (ws.usage) setUsage(ws.usage)
        if (ws.limits) setLimits(ws.limits)
      })
      .catch((err) => console.error("Failed to load workspace:", err))

    apiClient.workspaces
      .getAuditLogs()
      .then((logs) => {
        if (Array.isArray(logs)) setAuditLogs(logs as any)
      })
      .catch(() => {})

    apiClient.workspaces
      .getMembers()
      .then((res: any) => {
        if (Array.isArray(res?.members)) {
          setTeamMembers(
            res.members.map((m: any) => ({
              id: m.id,
              name: m.name,
              email: m.email,
              role: m.role === "owner" ? "admin" : m.role,
              department: m.department || "General",
              addedAt: m.addedAt ? new Date(m.addedAt).toLocaleDateString() : "Active",
            }))
          )
        }
      })
      .catch((err) => console.error("Failed to load members:", err))
  }, [user, activeWorkspace])

  const handleSaveWorkspace = async () => {
    try {
      await apiClient.workspaces.updateCurrent({
        name: companyName,
        slug: workspaceSlug,
        domain: companyDomain,
        company_size: companySize,
      })
      await refreshWorkspaces()
      toast.success("Workspace profile saved successfully")
    } catch (err: any) {
      toast.error(err?.message || "Failed to save workspace profile")
    }
  }

  const handleInviteMember = async () => {
    if (!inviteEmail || !inviteName) {
      toast.error("Please provide both name and email")
      return
    }

    try {
      await apiClient.workspaces.inviteMember({
        email: inviteEmail,
        name: inviteName,
        role: inviteRole,
        department: inviteDept,
      })
      toast.success(`Invitation email sent to ${inviteEmail}`)
      setIsInviteModalOpen(false)
      setInviteEmail("")
      setInviteName("")
    } catch (err: any) {
      toast.error(err?.message || "Failed to send invitation")
    }
  }

  const handleRemoveMember = async (id: string, name: string) => {
    try {
      await apiClient.workspaces.removeMember(id)
      setTeamMembers((prev) => prev.filter((m) => m.id !== id))
      toast.info(`${name} has been removed from workspace`)
    } catch (err: any) {
      toast.error(err?.message || "Failed to remove member")
    }
  }

  const handlePlanChange = async (plan: "starter" | "growth" | "enterprise") => {
    if (plan === "starter") {
      try {
        const res = (await apiClient.billing.createPortal()) as { url?: string }
        if (res?.url) window.location.href = res.url
      } catch (err: any) {
        toast.error(err?.message || "Failed to open billing portal")
      }
      return
    }
    try {
      const res = (await apiClient.billing.createCheckout(plan, billingCycle)) as { url?: string }
      if (res?.url) {
        window.location.href = res.url
      } else {
        setCurrentPlan(plan)
        setIsUpgradeModalOpen(false)
        toast.success(`Workspace subscription updated to ${plan.toUpperCase()} Plan`)
      }
    } catch (err: any) {
      toast.error(err?.message || "Billing checkout unavailable")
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
          <DashboardHeader
            heading="Settings & Workspace"
            text="Configure your company multi-tenant profile, team access permissions, and SaaS subscription quotas."
          />

          <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-8 space-y-6">
            <TabsList className="grid grid-cols-4 w-full sm:w-[560px]">
              <TabsTrigger value="workspace" className="gap-2 text-xs">
                <Building size={14} /> Organization
              </TabsTrigger>
              <TabsTrigger value="team" className="gap-2 text-xs">
                <Users size={14} /> Team & RBAC
              </TabsTrigger>
              <TabsTrigger value="billing" className="gap-2 text-xs">
                <CreditCard size={14} /> Plans & Usage
              </TabsTrigger>
              <TabsTrigger value="audit" className="gap-2 text-xs">
                <Shield size={14} /> Audit Log
              </TabsTrigger>
            </TabsList>

            {/* TAB 1: ORGANIZATION / WORKSPACE PROFILE */}
            <TabsContent value="workspace" className="space-y-6">
              <Card className="border border-border/80">
                <CardHeader>
                  <CardTitle className="text-base font-semibold">Organization Profile</CardTitle>
                  <CardDescription className="text-xs">
                    Your multi-tenant workspace identity across candidate emails, portals, and reports.
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-4 text-xs">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="font-medium text-foreground block mb-1">Company / Organization Name</label>
                      <Input
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        className="text-xs"
                      />
                    </div>

                    <div>
                      <label className="font-medium text-foreground block mb-1">Workspace Subdomain Slug</label>
                      <div className="flex items-center">
                        <span className="rounded-l-md border border-r-0 border-input bg-muted px-2.5 py-2 text-[11px] text-muted-foreground">
                          hirenexa.com/
                        </span>
                        <Input
                          value={workspaceSlug}
                          onChange={(e) => setWorkspaceSlug(e.target.value)}
                          className="rounded-l-none text-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="font-medium text-foreground block mb-1">Corporate Domain</label>
                      <Input
                        value={companyDomain}
                        onChange={(e) => setCompanyDomain(e.target.value)}
                        className="text-xs"
                        placeholder="acme.com"
                      />
                    </div>

                    <div>
                      <label className="font-medium text-foreground block mb-1">Company Size (Employees)</label>
                      <select
                        value={companySize}
                        onChange={(e) => setCompanySize(e.target.value)}
                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs"
                      >
                        <option value="1-10">1 - 10 (Early Stage)</option>
                        <option value="11-50">11 - 50 (Growth)</option>
                        <option value="50-250">50 - 250 (Mid-Market)</option>
                        <option value="250-1000">250 - 1,000 (Scale-up)</option>
                        <option value="1000+">1,000+ (Enterprise)</option>
                      </select>
                    </div>
                  </div>
                </CardContent>

                <CardFooter className="border-t border-border/60 bg-muted/20 px-6 py-3 flex justify-end">
                  <Button size="sm" className="text-xs" onClick={handleSaveWorkspace}>
                    Save Workspace Details
                  </Button>
                </CardFooter>
              </Card>

              {/* Data & Security Card */}
              <Card className="border border-border/80">
                <CardHeader>
                  <CardTitle className="text-base font-semibold">Data Privacy & Compliance</CardTitle>
                  <CardDescription className="text-xs">
                    GDPR data retention policies, EEO questionnaire triggers, and audit logging.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 text-xs">
                  <div className="flex items-center justify-between rounded-lg border border-border/60 p-3">
                    <div>
                      <div className="font-medium">Candidate Data Retention Window</div>
                      <div className="text-[11px] text-muted-foreground">
                        Automatically archive or anonymize rejected applicant profiles after 24 months.
                      </div>
                    </div>
                    <Badge variant="outline">24 Months (GDPR Standard)</Badge>
                  </div>

                  <div className="flex items-center justify-between rounded-lg border border-border/60 p-3">
                    <div>
                      <div className="font-medium">Blind Screening Default</div>
                      <div className="text-[11px] text-muted-foreground">
                        Redact candidate demographic indicators for interview panel members by default.
                      </div>
                    </div>
                    <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30">
                      Active
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* TAB 2: TEAM & ROLE-BASED ACCESS CONTROL */}
            <TabsContent value="team" className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold">Workspace Team Members ({teamMembers.length})</h3>
                  <p className="text-xs text-muted-foreground">
                    Control hiring permissions across Recruiters, Hiring Managers, and Panel Interviewers.
                  </p>
                </div>
                <Button size="sm" className="gap-1.5 text-xs" onClick={() => setIsInviteModalOpen(true)}>
                  <Plus size={14} /> Invite Member
                </Button>
              </div>

              {/* Roles Breakdown Legend */}
              <div className="grid gap-3 sm:grid-cols-4">
                {[
                  {
                    role: "Admin",
                    desc: "Full organization access, billing, and system configuration.",
                    badge: "bg-primary/10 text-primary border-primary/20",
                  },
                  {
                    role: "Recruiter",
                    desc: "Create jobs, manage candidates, outreach sequences, and offers.",
                    badge: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30",
                  },
                  {
                    role: "Hiring Manager",
                    desc: "Requisition owner, approve candidates, and lead final debriefs.",
                    badge: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30",
                  },
                  {
                    role: "Interviewer",
                    desc: "Restricted panel view: rubric scorecards & assigned interviews only.",
                    badge: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30",
                  },
                ].map((item) => (
                  <div key={item.role} className="rounded-lg border border-border/60 bg-muted/20 p-3 text-xs">
                    <Badge className={`text-[10px] ${item.badge} mb-1.5`}>{item.role}</Badge>
                    <p className="text-[11px] text-muted-foreground leading-snug">{item.desc}</p>
                  </div>
                ))}
              </div>

              {/* Members Table */}
              <Card className="border border-border/80">
                <CardContent className="p-0 divide-y divide-border/60">
                  {teamMembers.map((member) => (
                    <div
                      key={member.id}
                      className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between transition-colors hover:bg-muted/30"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm">{member.name}</span>
                          <span className="text-xs text-muted-foreground">• {member.department}</span>
                        </div>
                        <div className="text-xs text-muted-foreground">{member.email}</div>
                      </div>

                      <div className="flex items-center gap-3">
                        <select
                          value={member.role}
                          onChange={(e) => {
                            const newRole = e.target.value as TeamMember["role"]
                            setTeamMembers((prev) =>
                              prev.map((m) => (m.id === member.id ? { ...m, role: newRole } : m))
                            )
                            toast.success(`Role updated for ${member.name}`)
                          }}
                          className="rounded-md border border-input bg-background px-2.5 py-1 text-xs font-medium"
                        >
                          <option value="admin">Admin</option>
                          <option value="recruiter">Recruiter</option>
                          <option value="hiring_manager">Hiring Manager</option>
                          <option value="interviewer">Interviewer</option>
                        </select>

                        {member.role !== "admin" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                            onClick={() => handleRemoveMember(member.id, member.name)}
                          >
                            <Trash2 size={14} />
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>

            {/* TAB 3: SAAS SUBSCRIPTION TIERS & USAGE LIMITS */}
            <TabsContent value="billing" className="space-y-6">
              {/* Current Quota Consumption Meters */}
              <Card className="border border-border/80">
                <CardHeader className="flex flex-row items-center justify-between pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-base font-semibold">Active Subscription</CardTitle>
                      <Badge className="bg-primary text-primary-foreground uppercase text-[10px] tracking-wider">
                        {currentPlan} Plan
                      </Badge>
                    </div>
                    <CardDescription className="text-xs">
                      Billed {billingCycle} • Renews on March 31, 2027
                    </CardDescription>
                  </div>

                  <Button
                    size="sm"
                    className="text-xs gap-1.5"
                    onClick={() => setIsUpgradeModalOpen(true)}
                  >
                    <Crown size={14} /> Change Tier
                  </Button>
                </CardHeader>

                <CardContent className="space-y-4 pt-2">
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="rounded-lg border border-border/60 p-3.5 space-y-2">
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">Active Job Slots</span>
                        <span className="font-semibold">
                          {usage.activeJobs} / {limits.activeJobs < 0 ? "Unlimited" : limits.activeJobs}
                        </span>
                      </div>
                      <Progress
                        value={limits.activeJobs < 0 ? 25 : Math.min(100, (usage.activeJobs / Math.max(1, limits.activeJobs)) * 100)}
                        className="h-1.5"
                      />
                    </div>

                    <div className="rounded-lg border border-border/60 p-3.5 space-y-2">
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">Monthly AI Analyses</span>
                        <span className="font-semibold">
                          {usage.aiCreditsUsed} / {limits.aiCreditsPerMonth.toLocaleString()}
                        </span>
                      </div>
                      <Progress
                        value={Math.min(100, (usage.aiCreditsUsed / Math.max(1, limits.aiCreditsPerMonth)) * 100)}
                        className="h-1.5"
                      />
                    </div>

                    <div className="rounded-lg border border-border/60 p-3.5 space-y-2">
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">Team Member Seats</span>
                        <span className="font-semibold">
                          {usage.seats} / {limits.seats < 0 ? "Unlimited" : limits.seats}
                        </span>
                      </div>
                      <Progress
                        value={limits.seats < 0 ? 25 : Math.min(100, (usage.seats / Math.max(1, limits.seats)) * 100)}
                        className="h-1.5"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Tier Comparison Cards */}
              <div className="grid gap-6 md:grid-cols-3">
                {/* Starter */}
                <Card className={`border ${currentPlan === "starter" ? "border-primary shadow-xs ring-1 ring-primary" : "border-border/80"}`}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold text-sm">Starter</h4>
                      {currentPlan === "starter" && <Badge variant="secondary" className="text-[10px]">Current</Badge>}
                    </div>
                    <div className="mt-2 text-2xl font-bold">
                      $99 <span className="text-xs font-normal text-muted-foreground">/ month</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground">For early stage startups making their first key hires.</p>
                  </CardHeader>
                  <CardContent className="space-y-2 text-xs">
                    <div className="flex items-center gap-2"><Check size={14} className="text-emerald-500" /> Up to 3 Active Job Postings</div>
                    <div className="flex items-center gap-2"><Check size={14} className="text-emerald-500" /> 250 AI Parsed Resumes / month</div>
                    <div className="flex items-center gap-2"><Check size={14} className="text-emerald-500" /> Basic Scorecard & Public Portal</div>
                    <div className="flex items-center gap-2"><Check size={14} className="text-emerald-500" /> Up to 3 Team Seats</div>
                  </CardContent>
                  <CardFooter className="pt-2">
                    <Button
                      variant={currentPlan === "starter" ? "outline" : "default"}
                      className="w-full text-xs"
                      onClick={() => handlePlanChange("starter")}
                    >
                      {currentPlan === "starter" ? "Current Plan" : "Downgrade to Starter"}
                    </Button>
                  </CardFooter>
                </Card>

                {/* Growth */}
                <Card className={`relative border ${currentPlan === "growth" ? "border-primary shadow-xs ring-1 ring-primary" : "border-border/80"}`}>
                  <div className="absolute -top-2.5 right-4 rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-semibold text-primary-foreground uppercase tracking-wider">
                    Most Popular
                  </div>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold text-sm">Growth</h4>
                      {currentPlan === "growth" && <Badge variant="secondary" className="text-[10px]">Current</Badge>}
                    </div>
                    <div className="mt-2 text-2xl font-bold">
                      $299 <span className="text-xs font-normal text-muted-foreground">/ month</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground">High-velocity teams screening and hiring continuously.</p>
                  </CardHeader>
                  <CardContent className="space-y-2 text-xs">
                    <div className="flex items-center gap-2"><Check size={14} className="text-emerald-500" /> Unlimited Active Jobs</div>
                    <div className="flex items-center gap-2"><Check size={14} className="text-emerald-500" /> 2,500 AI Parsed Resumes / month</div>
                    <div className="flex items-center gap-2"><Check size={14} className="text-emerald-500" /> High-Velocity Triage Mode</div>
                    <div className="flex items-center gap-2"><Check size={14} className="text-emerald-500" /> Automated Candidate Email Cadences</div>
                    <div className="flex items-center gap-2"><Check size={14} className="text-emerald-500" /> Multi-Panel Scorecards & Debriefs</div>
                  </CardContent>
                  <CardFooter className="pt-2">
                    <Button
                      variant={currentPlan === "growth" ? "outline" : "default"}
                      className="w-full text-xs"
                      onClick={() => handlePlanChange("growth")}
                    >
                      {currentPlan === "growth" ? "Current Plan" : "Select Growth Plan"}
                    </Button>
                  </CardFooter>
                </Card>

                {/* Enterprise */}
                <Card className={`border ${currentPlan === "enterprise" ? "border-primary shadow-xs ring-1 ring-primary" : "border-border/80"}`}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold text-sm">Enterprise</h4>
                      {currentPlan === "enterprise" && <Badge variant="secondary" className="text-[10px]">Current</Badge>}
                    </div>
                    <div className="mt-2 text-2xl font-bold">
                      $799 <span className="text-xs font-normal text-muted-foreground">/ month</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground">Custom controls, SLAs, and dedicated integrations.</p>
                  </CardHeader>
                  <CardContent className="space-y-2 text-xs">
                    <div className="flex items-center gap-2"><Check size={14} className="text-emerald-500" /> Unlimited Everything</div>
                    <div className="flex items-center gap-2"><Check size={14} className="text-emerald-500" /> Custom Subdomain (careers.yourcompany.com)</div>
                    <div className="flex items-center gap-2"><Check size={14} className="text-emerald-500" /> Okta / SAML Single Sign-On (SSO)</div>
                    <div className="flex items-center gap-2"><Check size={14} className="text-emerald-500" /> Custom AI Evaluation Rubrics</div>
                    <div className="flex items-center gap-2"><Check size={14} className="text-emerald-500" /> Dedicated Account Manager & SLA</div>
                  </CardContent>
                  <CardFooter className="pt-2">
                    <Button
                      variant={currentPlan === "enterprise" ? "outline" : "default"}
                      className="w-full text-xs"
                      onClick={() => handlePlanChange("enterprise")}
                    >
                      {currentPlan === "enterprise" ? "Current Plan" : "Upgrade to Enterprise"}
                    </Button>
                  </CardFooter>
                </Card>
              </div>
            </TabsContent>

            {/* TAB 4: AUDIT LOG */}
            <TabsContent value="audit" className="space-y-4">
              <Card className="border border-border/80">
                <CardHeader>
                  <CardTitle className="text-base font-semibold">Workspace Audit Log</CardTitle>
                  <CardDescription className="text-xs">
                    Recent security, billing, offer, and team changes across your workspace.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {auditLogs.length === 0 ? (
                    <p className="text-xs text-muted-foreground py-6 text-center">No audit events recorded yet.</p>
                  ) : (
                    <div className="divide-y divide-border/60 text-xs">
                      {auditLogs.map((log) => (
                        <div key={log.id} className="py-2.5 flex items-center justify-between gap-4">
                          <div>
                            <span className="font-medium text-foreground">{log.action}</span>
                            <span className="text-muted-foreground"> · {log.target_type}</span>
                            {log.actor_email && (
                              <span className="text-muted-foreground"> by {log.actor_email}</span>
                            )}
                          </div>
                          <span className="text-muted-foreground shrink-0">
                            {new Date(log.created_at).toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Member Invite Modal */}
          <Dialog open={isInviteModalOpen} onOpenChange={setIsInviteModalOpen}>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="text-base flex items-center gap-2">
                  <Users size={16} className="text-primary" />
                  Invite Team Member
                </DialogTitle>
                <DialogDescription className="text-xs">
                  Grant access to your HireNexa ATS workspace with granular role permissions.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-3 py-2 text-xs">
                <div>
                  <label className="font-medium text-foreground block mb-1">Full Name</label>
                  <Input
                    value={inviteName}
                    onChange={(e) => setInviteName(e.target.value)}
                    placeholder="e.g. Rachel Green"
                    className="text-xs"
                  />
                </div>

                <div>
                  <label className="font-medium text-foreground block mb-1">Email Address</label>
                  <Input
                    type="email"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="colleague@company.com"
                    className="text-xs"
                  />
                </div>

                <div>
                  <label className="font-medium text-foreground block mb-1">Assigned Role</label>
                  <select
                    value={inviteRole}
                    onChange={(e) => setInviteRole(e.target.value as any)}
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs"
                  >
                    <option value="recruiter">Recruiter (Full Candidate & Job Access)</option>
                    <option value="hiring_manager">Hiring Manager (Requisition Owner & Final Debrief)</option>
                    <option value="interviewer">Interviewer (Scorecard & Candidate Interview Prep Only)</option>
                    <option value="admin">Admin (Workspace & Billing Manager)</option>
                  </select>
                </div>

                <div>
                  <label className="font-medium text-foreground block mb-1">Department</label>
                  <Input
                    value={inviteDept}
                    onChange={(e) => setInviteDept(e.target.value)}
                    placeholder="e.g. Backend Engineering"
                    className="text-xs"
                  />
                </div>
              </div>

              <DialogFooter className="gap-2 sm:gap-0">
                <Button variant="ghost" size="sm" className="text-xs" onClick={() => setIsInviteModalOpen(false)}>
                  Cancel
                </Button>
                <Button size="sm" className="text-xs" onClick={handleInviteMember}>
                  Send Invitation
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Upgrade Plan Modal */}
          <Dialog open={isUpgradeModalOpen} onOpenChange={setIsUpgradeModalOpen}>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="text-base flex items-center gap-2">
                  <Crown size={16} className="text-primary" />
                  Manage Plan Tier
                </DialogTitle>
                <DialogDescription className="text-xs">
                  Switch your HireNexa plan with immediate quota adjustments and prorated billing.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-3 py-2 text-xs">
                <div
                  onClick={() => setSelectedPlanForUpgrade("starter")}
                  className={`cursor-pointer rounded-lg border p-3 transition-colors ${
                    selectedPlanForUpgrade === "starter" ? "border-primary bg-primary/5" : "border-border/60"
                  }`}
                >
                  <div className="flex justify-between font-semibold">
                    <span>Starter Plan</span>
                    <span>$99/mo</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-0.5">3 active jobs, 250 resume analyses.</p>
                </div>

                <div
                  onClick={() => setSelectedPlanForUpgrade("growth")}
                  className={`cursor-pointer rounded-lg border p-3 transition-colors ${
                    selectedPlanForUpgrade === "growth" ? "border-primary bg-primary/5" : "border-border/60"
                  }`}
                >
                  <div className="flex justify-between font-semibold">
                    <span>Growth Plan (Recommended)</span>
                    <span>$299/mo</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-0.5">Unlimited jobs, Triage mode, 2,500 analyses.</p>
                </div>

                <div
                  onClick={() => setSelectedPlanForUpgrade("enterprise")}
                  className={`cursor-pointer rounded-lg border p-3 transition-colors ${
                    selectedPlanForUpgrade === "enterprise" ? "border-primary bg-primary/5" : "border-border/60"
                  }`}
                >
                  <div className="flex justify-between font-semibold">
                    <span>Enterprise Tier</span>
                    <span>$799/mo</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-0.5">Custom domain, SAML SSO, unlimited everything.</p>
                </div>
              </div>

              <DialogFooter className="gap-2 sm:gap-0">
                <Button variant="ghost" size="sm" className="text-xs" onClick={() => setIsUpgradeModalOpen(false)}>
                  Cancel
                </Button>
                <Button
                  size="sm"
                  className="text-xs"
                  onClick={() => handlePlanChange(selectedPlanForUpgrade as any)}
                >
                  Confirm & Update Subscription
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </DashboardShell>
      </main>
    </div>
  )
}
