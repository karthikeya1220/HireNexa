"use client"

import * as React from "react"
import Link from "next/link"
import { AlertTriangle } from "lucide-react"
import { useAuth } from "@/context/auth-context"

interface DashboardShellProps {
  children: React.ReactNode
  className?: string
}

export function DashboardShell({
  children,
  className,
  ...props
}: DashboardShellProps) {
  const { activeWorkspace } = useAuth()
  const isPastDue = activeWorkspace?.subscription_status === "past_due"

  return (
    <div className={`mx-auto w-full max-w-[1200px] px-5 py-8 md:px-8 ${className || ""}`} {...props}>
      {isPastDue && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-900 dark:text-amber-200">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>
              Your latest subscription payment failed. Update your payment method to avoid losing access to paid features.
            </span>
          </div>
          <Link
            href="/settings"
            className="rounded-md bg-amber-600 px-3 py-1 text-xs font-medium text-white hover:bg-amber-700"
          >
            Update Billing
          </Link>
        </div>
      )}
      {children}
    </div>
  )
}
