"use client"

import { useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import {
  FileCheck2,
  DollarSign,
  Send,
  Download,
  CheckCircle2,
  Clock,
  AlertCircle,
  Plus,
  Search,
  Filter,
  Eye,
  Building,
  UserCheck,
  ShieldCheck,
  ChevronRight,
  ExternalLink,
  Sparkles,
  Award,
  Signature,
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

interface JobOffer {
  id: string
  candidateName: string
  candidateEmail: string
  jobTitle: string
  department: string
  baseSalary: number
  equityShares: string
  signingBonus: number
  targetStartDate: string
  reportingManager: string
  status: "draft" | "pending_approval" | "approved" | "sent" | "signed" | "declined"
  approvedByHiringManager: boolean
  approvedByFinance: boolean
  sentAt?: string
  signedAt?: string
}

const INITIAL_OFFERS: JobOffer[] = [
  {
    id: "off-1",
    candidateName: "Sarah Chen",
    candidateEmail: "sarah.chen@example.com",
    jobTitle: "Senior Full Stack Engineer",
    department: "Engineering",
    baseSalary: 165000,
    equityShares: "18,000 ISOs (4-yr vest)",
    signingBonus: 10000,
    targetStartDate: "April 14, 2026",
    reportingManager: "Alex Rivera (VP Eng)",
    status: "approved",
    approvedByHiringManager: true,
    approvedByFinance: true,
  },
  {
    id: "off-2",
    candidateName: "Devon Miller",
    candidateEmail: "devon.m@example.com",
    jobTitle: "Staff Systems Engineer",
    department: "Infrastructure",
    baseSalary: 185000,
    equityShares: "25,000 ISOs (4-yr vest)",
    signingBonus: 15000,
    targetStartDate: "May 1, 2026",
    reportingManager: "Alex Rivera (VP Eng)",
    status: "sent",
    approvedByHiringManager: true,
    approvedByFinance: true,
    sentAt: "Yesterday, 3:45 PM",
  },
  {
    id: "off-3",
    candidateName: "Elena Rostova",
    candidateEmail: "elena.r@example.com",
    jobTitle: "Lead Product Designer",
    department: "Design",
    baseSalary: 155000,
    equityShares: "15,000 ISOs",
    signingBonus: 5000,
    targetStartDate: "April 21, 2026",
    reportingManager: "Dana Sterling",
    status: "pending_approval",
    approvedByHiringManager: true,
    approvedByFinance: false,
  },
  {
    id: "off-4",
    candidateName: "Tariq Mansour",
    candidateEmail: "tariq.m@example.com",
    jobTitle: "Senior DevOps Engineer",
    department: "Infrastructure",
    baseSalary: 160000,
    equityShares: "16,000 ISOs",
    signingBonus: 8000,
    targetStartDate: "March 15, 2026",
    reportingManager: "Alex Rivera (VP Eng)",
    status: "signed",
    approvedByHiringManager: true,
    approvedByFinance: true,
    sentAt: "March 1, 2026",
    signedAt: "March 4, 2026",
  },
]

export default function OffersPage() {
  const { userProfile } = useAuth()
  const router = useRouter()
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const isMobile = useMediaQuery("(max-width: 768px)")

  const [offers, setOffers] = useState<JobOffer[]>(INITIAL_OFFERS)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")

  // Create Offer Dialog
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [newCandidateName, setNewCandidateName] = useState("")
  const [newCandidateEmail, setNewCandidateEmail] = useState("")
  const [newJobTitle, setNewJobTitle] = useState("")
  const [newSalary, setNewSalary] = useState("160000")
  const [newBonus, setNewBonus] = useState("10000")
  const [newEquity, setNewEquity] = useState("15,000 ISOs")
  const [newStartDate, setNewStartDate] = useState("May 15, 2026")
  const [newManager, setNewManager] = useState("Alex Rivera (VP Engineering)")

  // Preview Document Dialog
  const [selectedOfferForPreview, setSelectedOfferForPreview] = useState<JobOffer | null>(null)

  const filteredOffers = useMemo(() => {
    return offers.filter((item) => {
      const matchesSearch =
        item.candidateName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.jobTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.candidateEmail.toLowerCase().includes(searchQuery.toLowerCase())

      if (!matchesSearch) return false

      if (statusFilter !== "all" && item.status !== statusFilter) {
        return false
      }
      return true
    })
  }, [offers, searchQuery, statusFilter])

  const handleCreateOffer = () => {
    if (!newCandidateName || !newJobTitle) {
      toast.error("Please fill in candidate name and job title")
      return
    }

    const createdOffer: JobOffer = {
      id: `off-${Date.now()}`,
      candidateName: newCandidateName,
      candidateEmail: newCandidateEmail || "candidate@example.com",
      jobTitle: newJobTitle,
      department: "Engineering",
      baseSalary: parseInt(newSalary) || 150000,
      signingBonus: parseInt(newBonus) || 0,
      equityShares: newEquity,
      targetStartDate: newStartDate,
      reportingManager: newManager,
      status: "pending_approval",
      approvedByHiringManager: true,
      approvedByFinance: false,
    }

    setOffers((prev) => [createdOffer, ...prev])
    toast.success(`Draft offer created for ${newCandidateName}`)
    setIsCreateModalOpen(false)
    setNewCandidateName("")
    setNewJobTitle("")
  }

  const handleApproveFinance = (id: string) => {
    setOffers((prev) =>
      prev.map((o) =>
        o.id === id ? { ...o, approvedByFinance: true, status: "approved" } : o
      )
    )
    toast.success("Finance sign-off approved! Offer is ready for candidate delivery.")
  }

  const handleSendToCandidate = (id: string, candidateName: string) => {
    setOffers((prev) =>
      prev.map((o) =>
        o.id === id
          ? { ...o, status: "sent", sentAt: "Just now" }
          : o
      )
    )
    toast.success(`Formal offer letter emailed to ${candidateName}`)
  }

  const handleSimulateCandidateSign = (id: string, candidateName: string) => {
    setOffers((prev) =>
      prev.map((o) =>
        o.id === id
          ? { ...o, status: "signed", signedAt: "Just now" }
          : o
      )
    )
    toast.success(`Candidate ${candidateName} has accepted & executed the offer! 🎉`)
    if (selectedOfferForPreview?.id === id) {
      setSelectedOfferForPreview(null)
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
            heading="Offer Management"
            text="Draft compensation packages, route executive approvals, and deliver digital offer letters."
          >
            <Button
              className="gap-2 text-xs"
              onClick={() => setIsCreateModalOpen(true)}
            >
              <Plus size={15} /> Create Offer Letter
            </Button>
          </DashboardHeader>

          {/* Quick Metrics */}
          <div className="mt-6 grid gap-4 sm:grid-cols-4">
            <Card className="border border-border/80">
              <CardContent className="p-4">
                <div className="text-xs text-muted-foreground flex justify-between items-center">
                  <span>Pending Approval</span>
                  <Clock size={14} className="text-amber-500" />
                </div>
                <div className="mt-2 text-2xl font-bold">
                  {offers.filter((o) => o.status === "pending_approval").length}
                </div>
                <div className="text-[11px] text-muted-foreground mt-0.5">Hiring Manager or Finance</div>
              </CardContent>
            </Card>

            <Card className="border border-border/80">
              <CardContent className="p-4">
                <div className="text-xs text-muted-foreground flex justify-between items-center">
                  <span>Ready to Dispatch</span>
                  <ShieldCheck size={14} className="text-blue-500" />
                </div>
                <div className="mt-2 text-2xl font-bold text-blue-600 dark:text-blue-400">
                  {offers.filter((o) => o.status === "approved").length}
                </div>
                <div className="text-[11px] text-muted-foreground mt-0.5">Fully approved letters</div>
              </CardContent>
            </Card>

            <Card className="border border-border/80">
              <CardContent className="p-4">
                <div className="text-xs text-muted-foreground flex justify-between items-center">
                  <span>Out for Signature</span>
                  <Send size={14} className="text-primary" />
                </div>
                <div className="mt-2 text-2xl font-bold">
                  {offers.filter((o) => o.status === "sent").length}
                </div>
                <div className="text-[11px] text-muted-foreground mt-0.5">Awaiting candidate sign-off</div>
              </CardContent>
            </Card>

            <Card className="border border-border/80">
              <CardContent className="p-4">
                <div className="text-xs text-muted-foreground flex justify-between items-center">
                  <span>Signed & Hired</span>
                  <CheckCircle2 size={14} className="text-emerald-500" />
                </div>
                <div className="mt-2 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                  {offers.filter((o) => o.status === "signed").length}
                </div>
                <div className="text-[11px] text-muted-foreground mt-0.5">Candidates converted to hires</div>
              </CardContent>
            </Card>
          </div>

          {/* Filter Bar */}
          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-md border border-input bg-background px-3 py-1.5 text-xs font-medium"
              >
                <option value="all">All Offers ({offers.length})</option>
                <option value="pending_approval">Pending Approval</option>
                <option value="approved">Approved & Ready</option>
                <option value="sent">Out for Signature</option>
                <option value="signed">Signed & Accepted</option>
              </select>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search offer by candidate or role..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 text-xs h-9"
              />
            </div>
          </div>

          {/* Offers Table */}
          <div className="mt-4 space-y-3">
            {filteredOffers.length === 0 ? (
              <Card className="border-dashed p-8 text-center">
                <p className="text-xs text-muted-foreground">No candidate offers found matching criteria.</p>
              </Card>
            ) : (
              filteredOffers.map((offer) => (
                <Card
                  key={offer.id}
                  className="transition-all hover:border-border hover:shadow-xs border border-border/80"
                >
                  <CardContent className="p-5">
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                      {/* Candidate & Package Breakdown */}
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-foreground">
                            {offer.candidateName}
                          </span>
                          <span className="text-xs text-muted-foreground">• {offer.jobTitle}</span>

                          {offer.status === "pending_approval" && (
                            <Badge className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30 text-[10px]">
                              Needs Finance Approval
                            </Badge>
                          )}
                          {offer.status === "approved" && (
                            <Badge className="bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30 text-[10px]">
                              Ready to Send
                            </Badge>
                          )}
                          {offer.status === "sent" && (
                            <Badge className="bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30 text-[10px]">
                              Out for Signature
                            </Badge>
                          )}
                          {offer.status === "signed" && (
                            <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 text-[10px]">
                              Signed & Accepted 🎉
                            </Badge>
                          )}
                        </div>

                        {/* Financial Summary */}
                        <div className="mt-2 flex flex-wrap items-center gap-4 text-xs">
                          <span>
                            Base: <strong className="text-foreground">${offer.baseSalary.toLocaleString()}/yr</strong>
                          </span>
                          {offer.signingBonus > 0 && (
                            <span>
                              Bonus: <strong className="text-foreground">${offer.signingBonus.toLocaleString()}</strong>
                            </span>
                          )}
                          <span>
                            Equity: <strong className="text-foreground">{offer.equityShares}</strong>
                          </span>
                          <span className="text-muted-foreground">
                            Start Date: {offer.targetStartDate}
                          </span>
                        </div>
                      </div>

                      {/* Approval Chain Indicators */}
                      <div className="flex flex-col gap-1 text-[11px]">
                        <div className="flex items-center gap-1.5 text-muted-foreground">
                          {offer.approvedByHiringManager ? (
                            <CheckCircle2 size={13} className="text-emerald-500" />
                          ) : (
                            <Clock size={13} className="text-amber-500" />
                          )}
                          <span>Hiring Manager: {offer.approvedByHiringManager ? "Approved" : "Pending"}</span>
                        </div>

                        <div className="flex items-center gap-1.5 text-muted-foreground">
                          {offer.approvedByFinance ? (
                            <CheckCircle2 size={13} className="text-emerald-500" />
                          ) : (
                            <Clock size={13} className="text-amber-500" />
                          )}
                          <span>Finance / CFO: {offer.approvedByFinance ? "Approved" : "Pending"}</span>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex items-center gap-2 pt-2 md:pt-0">
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 gap-1 text-xs"
                          onClick={() => setSelectedOfferForPreview(offer)}
                        >
                          <Eye size={13} /> View Letter
                        </Button>

                        {!offer.approvedByFinance && (
                          <Button
                            size="sm"
                            className="h-8 gap-1 text-xs bg-amber-600 hover:bg-amber-700 text-white"
                            onClick={() => handleApproveFinance(offer.id)}
                          >
                            <ShieldCheck size={13} /> Approve (Finance)
                          </Button>
                        )}

                        {offer.status === "approved" && (
                          <Button
                            size="sm"
                            className="h-8 gap-1.5 text-xs bg-primary text-primary-foreground"
                            onClick={() => handleSendToCandidate(offer.id, offer.candidateName)}
                          >
                            <Send size={13} /> Send to Candidate
                          </Button>
                        )}

                        {offer.status === "sent" && (
                          <Button
                            size="sm"
                            className="h-8 gap-1.5 text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
                            onClick={() => handleSimulateCandidateSign(offer.id, offer.candidateName)}
                          >
                            <CheckCircle2 size={13} /> Mark as Signed
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          {/* Create Offer Modal */}
          <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle className="text-base flex items-center gap-2">
                  <FileCheck2 size={16} className="text-primary" />
                  Generate Candidate Offer Letter
                </DialogTitle>
                <DialogDescription className="text-xs">
                  Create a compensation package and trigger the approval chain before delivery.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-3 py-2 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-medium text-foreground block mb-1">Candidate Full Name</label>
                    <Input
                      value={newCandidateName}
                      onChange={(e) => setNewCandidateName(e.target.value)}
                      placeholder="e.g. Jordan Lee"
                      className="text-xs"
                    />
                  </div>
                  <div>
                    <label className="font-medium text-foreground block mb-1">Candidate Email</label>
                    <Input
                      value={newCandidateEmail}
                      onChange={(e) => setNewCandidateEmail(e.target.value)}
                      placeholder="jordan.lee@example.com"
                      className="text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-medium text-foreground block mb-1">Position / Job Title</label>
                  <Input
                    value={newJobTitle}
                    onChange={(e) => setNewJobTitle(e.target.value)}
                    placeholder="e.g. Staff Distributed Systems Engineer"
                    className="text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-medium text-foreground block mb-1">Annual Base Salary ($ USD)</label>
                    <Input
                      type="number"
                      value={newSalary}
                      onChange={(e) => setNewSalary(e.target.value)}
                      className="text-xs"
                    />
                  </div>
                  <div>
                    <label className="font-medium text-foreground block mb-1">Sign-On Bonus ($ USD)</label>
                    <Input
                      type="number"
                      value={newBonus}
                      onChange={(e) => setNewBonus(e.target.value)}
                      className="text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-medium text-foreground block mb-1">Equity Grants / Options</label>
                    <Input
                      value={newEquity}
                      onChange={(e) => setNewEquity(e.target.value)}
                      className="text-xs"
                    />
                  </div>
                  <div>
                    <label className="font-medium text-foreground block mb-1">Target Start Date</label>
                    <Input
                      value={newStartDate}
                      onChange={(e) => setNewStartDate(e.target.value)}
                      className="text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-medium text-foreground block mb-1">Reporting Manager</label>
                  <Input
                    value={newManager}
                    onChange={(e) => setNewManager(e.target.value)}
                    className="text-xs"
                  />
                </div>
              </div>

              <DialogFooter className="gap-2 sm:gap-0">
                <Button variant="ghost" size="sm" className="text-xs" onClick={() => setIsCreateModalOpen(false)}>
                  Cancel
                </Button>
                <Button size="sm" className="text-xs" onClick={handleCreateOffer}>
                  Generate Offer Draft
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Formal Offer Document Previewer */}
          {selectedOfferForPreview && (
            <Dialog
              open={Boolean(selectedOfferForPreview)}
              onOpenChange={(open) => !open && setSelectedOfferForPreview(null)}
            >
              <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader className="border-b pb-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <DialogTitle className="text-base font-semibold">
                        Official Employment Offer Letter
                      </DialogTitle>
                      <DialogDescription className="text-xs">
                        Prepared for {selectedOfferForPreview.candidateName}
                      </DialogDescription>
                    </div>
                    <Badge variant="outline" className="uppercase text-[10px]">
                      Status: {selectedOfferForPreview.status}
                    </Badge>
                  </div>
                </DialogHeader>

                {/* Formatted Letter Document Body */}
                <div className="space-y-4 py-4 text-xs font-serif leading-relaxed text-foreground bg-muted/20 p-6 rounded-lg border border-border/60">
                  <div className="flex justify-between items-baseline border-b border-border/80 pb-3">
                    <span className="font-sans font-bold text-sm tracking-tight">HireNexa Technologies Inc.</span>
                    <span className="text-[11px] text-muted-foreground font-sans">Confidential</span>
                  </div>

                  <p>Dear {selectedOfferForPreview.candidateName},</p>

                  <p>
                    On behalf of HireNexa Technologies, we are thrilled to extend an offer of employment for the
                    position of <strong>{selectedOfferForPreview.jobTitle}</strong>. We were immensely impressed by your
                    technical qualifications and believe your experience will be instrumental to our team's mission.
                  </p>

                  <div className="my-3 space-y-2 rounded-md border border-border/80 bg-background p-4 font-sans text-xs">
                    <div className="font-semibold text-xs border-b pb-1.5 uppercase tracking-wider text-muted-foreground">
                      Summary of Compensation & Terms
                    </div>
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div>
                        <span className="text-muted-foreground">Position:</span>{" "}
                        <span className="font-medium">{selectedOfferForPreview.jobTitle}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Department:</span>{" "}
                        <span className="font-medium">{selectedOfferForPreview.department}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Annual Base Salary:</span>{" "}
                        <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                          ${selectedOfferForPreview.baseSalary.toLocaleString()} USD
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Sign-on Bonus:</span>{" "}
                        <span className="font-medium">
                          ${selectedOfferForPreview.signingBonus.toLocaleString()} USD
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Equity Grant:</span>{" "}
                        <span className="font-medium">{selectedOfferForPreview.equityShares}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Target Start Date:</span>{" "}
                        <span className="font-medium">{selectedOfferForPreview.targetStartDate}</span>
                      </div>
                    </div>
                  </div>

                  <p>
                    This position reports directly to {selectedOfferForPreview.reportingManager}. As a full-time
                    employee, you will also be eligible to participate in our comprehensive benefits package,
                    including health insurance, 401(k) matching, and flexible paid time off.
                  </p>

                  <div className="mt-6 pt-4 border-t border-border/80 flex justify-between items-end font-sans">
                    <div>
                      <div className="text-[11px] text-muted-foreground">Hiring Authority Signature:</div>
                      <div className="font-script text-base mt-1">Alex Rivera</div>
                      <div className="text-[10px] text-muted-foreground">VP of Engineering, HireNexa Inc.</div>
                    </div>

                    <div>
                      <div className="text-[11px] text-muted-foreground">Candidate Acceptance:</div>
                      {selectedOfferForPreview.status === "signed" ? (
                        <div className="mt-1 flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-semibold text-xs">
                          <CheckCircle2 size={14} /> Signed digitally on {selectedOfferForPreview.signedAt}
                        </div>
                      ) : (
                        <div className="mt-1 text-xs italic text-muted-foreground">
                          Pending Candidate E-Signature
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <DialogFooter className="gap-2 sm:gap-0">
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-xs gap-1"
                    onClick={() => {
                      toast.success("Offer Letter PDF downloaded")
                    }}
                  >
                    <Download size={13} /> Export PDF
                  </Button>

                  {selectedOfferForPreview.status === "sent" && (
                    <Button
                      size="sm"
                      className="text-xs gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white"
                      onClick={() =>
                        handleSimulateCandidateSign(
                          selectedOfferForPreview.id,
                          selectedOfferForPreview.candidateName
                        )
                      }
                    >
                      <CheckCircle2 size={13} /> Execute E-Signature
                    </Button>
                  )}
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}
        </DashboardShell>
      </main>
    </div>
  )
}
