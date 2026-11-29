"use client"

import { Briefcase, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"

interface EmptyStateProps {
  hasFilters: boolean
  onCreateJob: () => void
}

export function EmptyState({ hasFilters, onCreateJob }: EmptyStateProps) {
  return (
    <div className="rounded-xl border border-dashed border-border px-6 py-16 text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <Briefcase size={20} strokeWidth={1.5} />
      </div>
      <h3 className="lp-serif text-xl">No jobs found</h3>
      <p className="mx-auto mt-1 mb-6 max-w-sm text-sm text-muted-foreground">
        {hasFilters ? "Try adjusting your filters or search query" : "Start by creating your first job posting"}
      </p>
      {!hasFilters && (
        <Button onClick={onCreateJob}>
          <Plus size={16} strokeWidth={1.5} className="mr-2" />
          Create new job
        </Button>
      )}
    </div>
  )
}
