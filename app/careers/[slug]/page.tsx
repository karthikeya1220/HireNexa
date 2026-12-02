"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { Building2, MapPin, Briefcase, Clock, ArrowRight, DollarSign } from "lucide-react"
import apiClient from "@/lib/api-client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

interface CareersData {
  workspace: {
    id: string
    name: string
    slug: string
    domain?: string | null
    company_size?: string | null
  }
  jobs: Array<{
    id: string
    title: string
    company: string
    location: string
    employment_type: string
    experience_required: string
    salary_range: string
    mode_of_work?: string
  }>
}

export default function PublicCareersPage() {
  const params = useParams<{ slug: string }>()
  const slug = params?.slug

  const [data, setData] = useState<CareersData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!slug) return
    apiClient.portal
      .getCareers(slug)
      .then((res) => setData(res as CareersData))
      .catch((err: any) => setError(err?.message || "Careers page not found"))
      .finally(() => setLoading(false))
  }, [slug])

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle>Careers Board Unavailable</CardTitle>
            <CardDescription>{error || "No open positions found."}</CardDescription>
          </CardHeader>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background py-12 px-4">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="space-y-3 border-b border-border pb-6">
          <div className="flex items-center gap-2.5 text-accent text-sm font-medium">
            <Building2 className="h-4 w-4" />
            <span>{data.workspace.name}</span>
            {data.workspace.company_size && (
              <Badge variant="outline" className="text-xs">
                {data.workspace.company_size} people
              </Badge>
            )}
          </div>
          <h1 className="lp-serif text-4xl text-foreground">Open Roles at {data.workspace.name}</h1>
          <p className="text-sm text-muted-foreground">
            {data.jobs.length} open {data.jobs.length === 1 ? "position" : "positions"} — apply directly in under a minute.
          </p>
        </div>

        {data.jobs.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-sm text-muted-foreground">
              There are currently no open roles listed. Check back soon.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {data.jobs.map((job) => (
              <Card key={job.id} className="border-border bg-card hover:border-accent/50 transition-colors">
                <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-2">
                    <h2 className="text-lg font-semibold text-foreground">{job.title}</h2>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" /> {job.location}
                      </span>
                      <span className="flex items-center gap-1">
                        <Briefcase className="h-3.5 w-3.5" /> {job.employment_type}
                      </span>
                      {job.experience_required && (
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" /> {job.experience_required}
                        </span>
                      )}
                      {job.salary_range && (
                        <span className="flex items-center gap-1">
                          <DollarSign className="h-3.5 w-3.5" /> {job.salary_range}
                        </span>
                      )}
                    </div>
                  </div>
                  <Link href={`/portal/${job.id}`}>
                    <Button size="sm" className="gap-1.5 shrink-0">
                      Apply now <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
