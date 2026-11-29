"use client"

import { Button } from "@/components/ui/button"
import { Icons } from "@/components/icons"
import { useRouter } from "next/navigation"

interface EmptyStateProps {
  title: string
  description: string
  actionLabel: string
  actionHref: string
  icon?: keyof typeof Icons
}

export function EmptyState({ title, description, actionLabel, actionHref, icon = "file" }: EmptyStateProps) {
  const router = useRouter()
  const Icon = Icons[icon]

  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="lp-serif text-xl">{title}</h3>
      <p className="mb-6 mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>
      <Button onClick={() => router.push(actionHref)}>{actionLabel}</Button>
    </div>
  )
}
