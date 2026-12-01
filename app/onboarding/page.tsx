"use client"

import { Suspense, useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Building2, Sparkles, ArrowRight, CheckCircle2, Users } from "lucide-react"
import { useAuth } from "@/context/auth-context"
import apiClient, { setActiveWorkspaceId } from "@/lib/api-client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { toast } from "sonner"

function OnboardingContent() {
  const { user, loading, workspaces, workspaceLoading, refreshWorkspaces } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()
  const inviteToken = searchParams.get("invite")

  const [name, setName] = useState("")
  const [domain, setDomain] = useState("")
  const [companySize, setCompanySize] = useState("10-50")
  const [seedDemo, setSeedDemo] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [acceptingInvite, setAcceptingInvite] = useState(false)

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login")
    }
  }, [user, loading, router])

  // Auto-accept invite if ?invite=token is present and user is signed in
  useEffect(() => {
    if (!user || !inviteToken || acceptingInvite) return
    setAcceptingInvite(true)
    apiClient.workspaces
      .acceptInvite(inviteToken)
      .then(async (res: any) => {
        if (res?.workspaceId) {
          setActiveWorkspaceId(res.workspaceId)
        }
        await refreshWorkspaces()
        toast.success("Joined workspace successfully")
        router.push("/dashboard")
      })
      .catch((err: any) => {
        toast.error(err?.message || "Invalid or expired workspace invite")
        setAcceptingInvite(false)
      })
  }, [user, inviteToken, acceptingInvite, refreshWorkspaces, router])

  // If user already has a workspace and no invite token, go to dashboard
  useEffect(() => {
    if (!loading && !workspaceLoading && user && workspaces.length > 0 && !inviteToken) {
      router.push("/dashboard")
    }
  }, [loading, workspaceLoading, user, workspaces, inviteToken, router])

  const handleCreateWorkspace = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      toast.error("Please enter your company or workspace name")
      return
    }
    setSubmitting(true)
    try {
      const created = (await apiClient.workspaces.create({
        name: name.trim(),
        domain: domain.trim() || undefined,
        company_size: companySize,
      })) as { id: string }

      setActiveWorkspaceId(created.id)

      if (seedDemo) {
        try {
          await apiClient.workspaces.seedDemo()
        } catch {
          // Non-fatal if demo seeding fails
        }
      }

      await refreshWorkspaces()
      toast.success("Workspace created! Welcome to HireNexa.")
      router.push("/dashboard")
    } catch (err: any) {
      toast.error(err?.message || "Failed to create workspace")
    } finally {
      setSubmitting(false)
    }
  }

  if (loading || acceptingInvite) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-3 p-6">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-muted-foreground">
          {acceptingInvite ? "Accepting your workspace invitation..." : "Loading your account..."}
        </p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="w-full max-w-lg space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-accent/15 text-accent">
            <Building2 className="h-6 w-6" />
          </div>
          <h1 className="lp-serif text-3xl text-foreground">Set up your recruiting workspace</h1>
          <p className="text-sm text-muted-foreground">
            Create an isolated workspace for your team&apos;s jobs, candidates, interviews, and offers.
          </p>
        </div>

        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle className="text-lg">Workspace details</CardTitle>
            <CardDescription>
              You&apos;ll start on the Starter plan and can invite teammates or upgrade anytime.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateWorkspace} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="ws-name">Company or Workspace Name</Label>
                <Input
                  id="ws-name"
                  placeholder="e.g., Acme Labs"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="ws-domain">Company Domain (optional)</Label>
                  <Input
                    id="ws-domain"
                    placeholder="acmelabs.com"
                    value={domain}
                    onChange={(e) => setDomain(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="ws-size">Team Size</Label>
                  <select
                    id="ws-size"
                    value={companySize}
                    onChange={(e) => setCompanySize(e.target.value)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    <option value="1-10">1 - 10 employees</option>
                    <option value="10-50">10 - 50 employees</option>
                    <option value="50-250">50 - 250 employees</option>
                    <option value="250+">250+ employees</option>
                  </select>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-lg border border-border bg-muted/30 p-3.5">
                <Checkbox
                  id="seed-demo"
                  checked={seedDemo}
                  onCheckedChange={(checked) => setSeedDemo(checked === true)}
                  className="mt-0.5"
                />
                <div className="space-y-1">
                  <Label htmlFor="seed-demo" className="text-sm font-medium cursor-pointer flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-accent" />
                    Populate with a sample job &amp; candidates
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Adds 1 sample requisition, 2 evaluated candidates, and 1 scheduled interview so you can test triage right away.
                  </p>
                </div>
              </div>

              <Button type="submit" className="w-full gap-2" disabled={submitting}>
                {submitting ? "Creating workspace..." : "Create workspace & launch"}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="flex items-center justify-center gap-6 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Tenant-isolated data</span>
          <span className="flex items-center gap-1.5"><Users className="h-3.5 w-3.5 text-accent" /> Role-based team access</span>
        </div>
      </div>
    </div>
  )
}

export default function OnboardingPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <OnboardingContent />
    </Suspense>
  )
}
