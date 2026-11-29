"use client"

import { formatDistanceToNow } from "date-fns"
import { Briefcase, Building, MapPin, DollarSign } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import type { Job } from "@/types/jobs"

interface JobCardProps {
  job: Job
  viewMode: "grid" | "list"
  onClick: (job: Job) => void
  isAssignedToCurrentUser: boolean
}

export function JobCard({ job, viewMode, onClick, isAssignedToCurrentUser }: JobCardProps) {
  const timeAgo = formatDistanceToNow(job.created_at, { addSuffix: true })

  const totalApplications = job.total_applications || 0
  const applicationProgress = totalApplications > 0 ? Math.round((job.shortlisted / totalApplications) * 100) : 0

  const status = (
    <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
      <span
        className="h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: job.status === "active" ? "hsl(var(--positive))" : "hsl(var(--muted-foreground))" }}
        aria-hidden
      />
      {job.status}
    </span>
  )

  return (
    <div
      className={`flex flex-col rounded-xl border border-border bg-card transition-colors hover:border-muted-foreground/30 cursor-pointer ${
        viewMode === "grid" ? "p-5" : "p-5"
      }`}
      onClick={() => onClick(job)}
    >
      <div className={`flex ${viewMode === "grid" ? "flex-col" : "flex-col justify-between gap-3 sm:flex-row sm:items-start"}`}>
        <div className={viewMode === "grid" ? "" : "flex-1"}>
          <div className="mb-1 flex items-center gap-2">
            <Briefcase size={16} strokeWidth={1.5} className="flex-shrink-0 text-muted-foreground" />
            <h3 className="line-clamp-1 text-base font-medium">{job.title}</h3>
          </div>

          <div className="ml-6 space-y-1 text-[13px] text-muted-foreground">
            <div className="flex items-center">
              <Building size={14} strokeWidth={1.5} className="mr-2 flex-shrink-0" />
              <span className="line-clamp-1">{job.company}</span>
            </div>
            {job.location && (
              <div className="flex items-center">
                <MapPin size={14} strokeWidth={1.5} className="mr-2 flex-shrink-0" />
                <span className="line-clamp-1">{job.location}</span>
              </div>
            )}
            {(job.employment_type || job.experience_required) && (
              <div className="flex items-center">
                <Briefcase size={14} strokeWidth={1.5} className="mr-2 flex-shrink-0" />
                <span className="line-clamp-1">
                  {job.employment_type}
                  {job.employment_type && job.experience_required && " · "}
                  {job.experience_required}
                </span>
              </div>
            )}
            {job.salary_range && (
              <div className="flex items-center">
                <DollarSign size={14} strokeWidth={1.5} className="mr-2 flex-shrink-0" />
                <span className="line-clamp-1 figure">{job.salary_range}</span>
              </div>
            )}
          </div>

          {viewMode === "grid" && (
            <div className="mt-4 flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Posted {timeAgo}</span>
              {status}
            </div>
          )}
        </div>

        {viewMode === "list" && (
          <div className="flex flex-col items-start gap-2 sm:items-end">
            <div className="flex items-center gap-3">
              <span className="text-xs text-muted-foreground">Posted {timeAgo}</span>
              {status}
            </div>
            {job.skills_required && job.skills_required.length > 0 && (
              <div className="flex flex-wrap gap-1.5 sm:justify-end">
                {job.skills_required.slice(0, 3).map((skill, index) => (
                  <Badge key={index} variant="outline" className="text-xs font-normal text-muted-foreground">
                    {skill}
                  </Badge>
                ))}
                {job.skills_required.length > 3 && (
                  <Badge variant="outline" className="text-xs font-normal text-muted-foreground">
                    +{job.skills_required.length - 3}
                  </Badge>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Only show application progress if there are applications */}
      {totalApplications > 0 && (
        <div className={`${viewMode === "grid" ? "mt-4 border-t border-border pt-4" : "mt-4 border-t border-border pt-4"}`}>
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Shortlisted</span>
            <span className="figure text-xs text-foreground">{applicationProgress}%</span>
          </div>
          <Progress value={applicationProgress} className="h-1" />

          <div className="mt-3 flex flex-wrap gap-4 text-xs">
            <span className="figure text-muted-foreground">{job.total_applications} applied</span>
            {job.shortlisted > 0 && (
              <span className="figure" style={{ color: "hsl(var(--positive))" }}>
                {job.shortlisted} shortlisted
              </span>
            )}
            {job.in_progress > 0 && (
              <span className="figure" style={{ color: "hsl(var(--warning))" }}>
                {job.in_progress} in progress
              </span>
            )}
            {job.rejected > 0 && (
              <span className="figure text-muted-foreground">{job.rejected} rejected</span>
            )}
          </div>
        </div>
      )}

      {isAssignedToCurrentUser && (
        <div className="mt-3">
          <span className="text-xs text-muted-foreground">Assigned to you</span>
        </div>
      )}
    </div>
  )
}
