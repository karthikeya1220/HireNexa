import * as React from "react"

interface DashboardShellProps {
  children: React.ReactNode
  className?: string
}

export function DashboardShell({
  children,
  className,
  ...props
}: DashboardShellProps) {
  return (
    <div className={`mx-auto w-full max-w-[1200px] px-5 py-8 md:px-8 ${className}`} {...props}>
      {children}
    </div>
  )
}