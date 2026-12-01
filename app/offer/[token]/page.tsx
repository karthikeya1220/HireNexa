"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { CheckCircle2, FileCheck2, XCircle, Building2, Calendar, DollarSign, ShieldCheck } from "lucide-react"
import apiClient from "@/lib/api-client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"

interface PublicOffer {
  id: string
  companyName: string
  candidateName: string
  candidateEmail: string
  jobTitle: string
  department: string
  baseSalary: number
  currency: string
  equityShares: string
  signingBonus: number
  targetStartDate: string
  reportingManager: string
  status: string
  signatureName?: string
  signedAt?: string
}

export default function PublicOfferPage() {
  const params = useParams<{ token: string }>()
  const token = params?.token

  const [offer, setOffer] = useState<PublicOffer | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [signatureName, setSignatureName] = useState("")
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!token) return
    apiClient.offers
      .getPublicOffer(token)
      .then((res) => setOffer(res as PublicOffer))
      .catch((err: any) => setError(err?.message || "Offer link is invalid or expired"))
      .finally(() => setLoading(false))
  }, [token])

  const handleRespond = async (action: "sign" | "decline") => {
    if (!token) return
    if (action === "sign" && !signatureName.trim()) {
      toast.error("Please type your full legal name to sign")
      return
    }
    setSubmitting(true)
    try {
      const updated = (await apiClient.offers.respondPublicOffer(token, {
        action,
        signatureName: action === "sign" ? signatureName.trim() : undefined,
      })) as PublicOffer
      setOffer((prev) => (prev ? { ...prev, ...updated } : updated))
      toast.success(action === "sign" ? "Offer accepted and signed!" : "Offer declined.")
    } catch (err: any) {
      toast.error(err?.message || "Failed to submit response")
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (error || !offer) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle>Offer Unavailable</CardTitle>
            <CardDescription>{error || "This offer link is no longer valid."}</CardDescription>
          </CardHeader>
        </Card>
      </div>
    )
  }

  const isFinalized = offer.status === "signed" || offer.status === "declined"

  return (
    <div className="min-h-screen bg-background py-12 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Building2 className="h-5 w-5 text-accent" />
            <span className="font-semibold text-foreground">{offer.companyName}</span>
          </div>
          <Badge variant="outline" className="capitalize">
            {offer.status.replace("_", " ")}
          </Badge>
        </div>

        <Card className="border-border bg-card">
          <CardHeader className="border-b border-border/60">
            <div className="flex items-center gap-2 text-accent text-xs font-medium uppercase tracking-wider">
              <FileCheck2 className="h-4 w-4" /> Official Offer of Employment
            </div>
            <CardTitle className="lp-serif text-3xl pt-1">{offer.jobTitle}</CardTitle>
            <CardDescription>
              Prepared for <strong>{offer.candidateName}</strong> ({offer.candidateEmail})
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-lg border border-border p-4 space-y-1">
                <div className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <DollarSign className="h-3.5 w-3.5" /> Base Compensation
                </div>
                <div className="text-xl font-semibold text-foreground">
                  {offer.currency} {offer.baseSalary.toLocaleString()} / yr
                </div>
              </div>
              <div className="rounded-lg border border-border p-4 space-y-1">
                <div className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" /> Target Start Date
                </div>
                <div className="text-xl font-semibold text-foreground">{offer.targetStartDate}</div>
              </div>
            </div>

            <div className="rounded-lg bg-muted/40 border border-border p-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Department</span>
                <span className="font-medium">{offer.department}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Reporting Manager</span>
                <span className="font-medium">{offer.reportingManager}</span>
              </div>
              {offer.signingBonus > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Signing Bonus</span>
                  <span className="font-medium">
                    {offer.currency} {offer.signingBonus.toLocaleString()}
                  </span>
                </div>
              )}
              {offer.equityShares && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Equity Grant</span>
                  <span className="font-medium">{offer.equityShares}</span>
                </div>
              )}
            </div>

            {isFinalized ? (
              <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 flex items-center gap-3">
                {offer.status === "signed" ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                ) : (
                  <XCircle className="h-5 w-5 text-destructive shrink-0" />
                )}
                <div className="text-sm">
                  <p className="font-medium text-foreground">
                    {offer.status === "signed"
                      ? `Signed by ${offer.signatureName}`
                      : "Offer declined"}
                  </p>
                  {offer.signedAt && (
                    <p className="text-xs text-muted-foreground">
                      Recorded on {new Date(offer.signedAt).toLocaleString()}
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-4 pt-2 border-t border-border">
                <div className="space-y-1.5">
                  <Label htmlFor="sig">Type your full legal name to electronically sign</Label>
                  <Input
                    id="sig"
                    placeholder={offer.candidateName}
                    value={signatureName}
                    onChange={(e) => setSignatureName(e.target.value)}
                  />
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <Button
                    className="flex-1 gap-2"
                    onClick={() => handleRespond("sign")}
                    disabled={submitting}
                  >
                    <ShieldCheck className="h-4 w-4" />
                    Accept &amp; Sign Offer
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleRespond("decline")}
                    disabled={submitting}
                  >
                    Decline
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
