"use client"

import { FileText, ExternalLink, Clock } from "lucide-react"
import Link from "next/link"

interface RecentFileCardProps {
  filename: string
  date: string
  matchScore?: number
  fileSize: string
  fileType: "pdf" | "docx" | "doc"
  id: string
  status?: "success" | "error" | "processing"
  errorMessage?: string
}

export function RecentFileCard({
  filename,
  date,
  matchScore,
  fileSize,
  status = "success",
  errorMessage,
  id,
}: RecentFileCardProps) {
  return (
    <div
      className={`rounded-xl border bg-card p-4 ${
        status === "error" ? "border-destructive/30" : "border-border"
      }`}
    >
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center">
          <div className="mr-3 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
            <FileText size={16} strokeWidth={1.5} />
          </div>
          <div className="min-w-0">
            <h3 className="truncate text-sm font-medium">{filename}</h3>
            <div className="flex items-center text-xs text-muted-foreground">
              <Clock size={12} strokeWidth={1.5} className="mr-1" />
              <span className="figure">{date}</span>
              <span className="mx-1.5">·</span>
              <span className="figure">{fileSize}</span>
              {status !== "success" && (
                <>
                  <span className="mx-1.5">·</span>
                  <span style={status === "error" ? { color: "hsl(var(--destructive))" } : { color: "hsl(var(--warning))" }}>
                    {status === "error" ? "Failed" : "Processing"}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
        {matchScore !== undefined && status === "success" && (
          <span className="figure flex-shrink-0 text-sm" style={{ color: "hsl(var(--accent))" }}>
            {matchScore}%
          </span>
        )}
      </div>

      {status === "error" && errorMessage && (
        <div className="mb-3 rounded-md bg-destructive/10 p-2 text-[13px] text-destructive">{errorMessage}</div>
      )}

      {status === "success" ? (
        <Link
          href={`/profiles/${id}`}
          className="flex w-full items-center justify-center rounded-lg border border-border py-2 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          View analysis
          <ExternalLink size={13} strokeWidth={1.5} className="ml-2" />
        </Link>
      ) : (
        <div className="flex w-full items-center justify-center rounded-lg border border-dashed border-border py-2 text-[13px] text-muted-foreground">
          {status === "processing" ? "Processing" : "Upload failed"}
        </div>
      )}
    </div>
  )
}
