"use client"

import { useState } from "react"
import { Settings as SettingsIcon } from "lucide-react"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { useMobile } from "@/hooks/use-mobile"

export default function SettingsPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const isMobile = useMobile()

  return (
    <div className="min-h-screen bg-background">
      <DashboardSidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <div
        className="min-h-screen"
        style={{ marginLeft: isMobile ? 0 : isSidebarOpen ? "16rem" : "4.5rem" }}
      >
        <div className="mx-auto max-w-[900px] px-5 py-8 md:px-8">
          <div className="mb-8 space-y-1">
            <h1 className="lp-serif text-[28px] leading-tight">Settings</h1>
            <p className="text-sm text-muted-foreground">Account and workspace preferences</p>
          </div>

          <div className="rounded-xl border border-dashed border-border px-6 py-16 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <SettingsIcon size={20} strokeWidth={1.5} />
            </div>
            <h2 className="text-base font-medium">Nothing to configure yet</h2>
            <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
              Roles and vendor access are managed from the admin pages
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
