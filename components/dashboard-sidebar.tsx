"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/context/auth-context"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  FileText,
  User,
  Users,
  Search,
  Settings,
  LogOut,
  X,
  Briefcase,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  Shield,
  Key,
  Menu,
  LayoutDashboard,
  Calendar,
  FileCheck2,
  Building2,
  ExternalLink,
} from "lucide-react"
import { useMobile } from "@/hooks/use-mobile"
import { useRouter } from "next/navigation"

interface DashboardSidebarProps {
  isOpen: boolean
  setIsOpen: (isOpen: boolean) => void
}

interface NavItem {
  id: string
  label: string
  icon: React.ReactNode
  href: string
}

export function DashboardSidebar({ isOpen, setIsOpen }: DashboardSidebarProps) {
  // AuthProvider already loads the profile + admin flag from the API — no
  // separate Firestore read needed here.
  const { user, isAdmin, userProfile: profile, workspaces, activeWorkspace, switchWorkspace } = useAuth()
  const router = useRouter()
  const isMobile = useMobile()
  const pathname = usePathname()
  const [activeItem, setActiveItem] = useState("")
  // The drawer is closed by default on small screens, independent of the
  // page-level sidebar state, so every page gets the same mobile behaviour.
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  useEffect(() => {
    // Map paths to navigation items
    if (pathname === "/dashboard" || pathname.startsWith("/dashboard")) {
      setActiveItem("dashboard")
    } else if (pathname.includes("/interviews")) {
      setActiveItem("interviews")
    } else if (pathname.includes("/offers")) {
      setActiveItem("offers")
    } else if (pathname.includes("/upload-resume")) {
      setActiveItem("upload")
    } else if (pathname.includes("/profiles")) {
      setActiveItem("profiles")
    } else if (pathname.includes("/keyword-matcher")) {
      setActiveItem("keywords")
    } else if (pathname.includes("/job")) {
      setActiveItem("jobs")
    } else if (pathname.includes("/admin")) {
      setActiveItem("admin")
    } else if (pathname.includes("/settings")) {
      setActiveItem("settings")
    } else if (pathname.includes("/help")) {
      setActiveItem("help")
    }
  }, [pathname])

  const navItems: NavItem[] = [
    { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard size={18} strokeWidth={1.5} />, href: "/dashboard" },
    { id: "jobs", label: "Jobs & Pipeline", icon: <Briefcase size={18} strokeWidth={1.5} />, href: "/job" },
    { id: "interviews", label: "Interviews", icon: <Calendar size={18} strokeWidth={1.5} />, href: "/interviews" },
    { id: "offers", label: "Offers", icon: <FileCheck2 size={18} strokeWidth={1.5} />, href: "/offers" },
    { id: "profiles", label: "Talent pool", icon: <Users size={18} strokeWidth={1.5} />, href: "/profiles" },
    { id: "upload", label: "Parse resumes", icon: <FileText size={18} strokeWidth={1.5} />, href: "/upload-resume" },
    { id: "keywords", label: "Keyword matcher", icon: <Search size={18} strokeWidth={1.5} />, href: "/keyword-matcher" },
  ]

  const adminNavItems: NavItem[] = [
    { id: "admin", label: "Admin dashboard", icon: <Shield size={18} strokeWidth={1.5} />, href: "/admin" },
    { id: "admin-access", label: "Admin access", icon: <Key size={18} strokeWidth={1.5} />, href: "/admin-access" },
  ]

  const secondaryNavItems: NavItem[] = [
    { id: "settings", label: "Settings", icon: <Settings size={18} strokeWidth={1.5} />, href: "/settings" },
    { id: "help", label: "Help & support", icon: <HelpCircle size={18} strokeWidth={1.5} />, href: "/help" },
  ]

  const expanded = isMobile ? mobileOpen : isOpen

  const closeMobile = () => {
    setMobileOpen(false)
    setIsOpen(false)
  }

  const renderNav = (items: NavItem[]) => (
    <nav className="flex flex-col gap-0.5">
      {items.map((item) => {
        const active = activeItem === item.id
        return (
          <Link
            key={item.id}
            href={item.href}
            title={expanded ? undefined : item.label}
            className={`relative flex h-9 items-center rounded-lg transition-colors ${
              expanded ? "gap-2.5 px-2.5" : "justify-center"
            } ${active ? "bg-secondary text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}
            onClick={() => {
              setActiveItem(item.id)
              if (isMobile) closeMobile()
            }}
          >
            {active && <span className="absolute left-0 h-4 w-0.5 rounded-full bg-accent" aria-hidden />}
            <span className="flex-shrink-0">{item.icon}</span>
            {expanded && <span className="truncate text-sm">{item.label}</span>}
          </Link>
        )
      })}
    </nav>
  )

  const SectionLabel = ({ children }: { children: React.ReactNode }) =>
    expanded ? (
      <div className="px-2.5 pb-1.5 pt-5 text-[11px] font-medium text-muted-foreground">{children}</div>
    ) : (
      <div className="mx-2 my-3 border-t border-border" />
    )

  return (
    <>
      {isMobile && mobileOpen && (
        <div className="fixed inset-0 z-40 bg-foreground/20" onClick={closeMobile} aria-hidden />
      )}

      {isMobile && !mobileOpen && (
        <button
          onClick={() => setMobileOpen(true)}
          className="fixed bottom-4 left-4 z-40 flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:text-foreground"
          aria-label="Open menu"
        >
          <Menu size={18} strokeWidth={1.5} />
        </button>
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col overflow-hidden border-r border-border bg-card ${
          isMobile
            ? `w-64 transition-transform duration-200 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`
            : isOpen
              ? "w-64"
              : "w-[4.5rem]"
        }`}
      >
        {/* Brand */}
        <div className={`flex h-14 flex-shrink-0 items-center border-b border-border ${expanded ? "justify-between px-3" : "justify-center px-2"}`}>
          {expanded ? (
            <Link href="/dashboard" className="flex min-w-0 items-baseline gap-2">
              <span className="truncate text-[15px] font-medium tracking-[-0.01em]">HireNexa</span>
              <span className="figure text-[10px] text-muted-foreground">ATS</span>
            </Link>
          ) : (
            <Link href="/dashboard" className="figure text-[11px] text-muted-foreground hover:text-foreground">
              HN
            </Link>
          )}

          {isMobile ? (
            <button
              onClick={closeMobile}
              className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label="Close menu"
            >
              <X size={18} strokeWidth={1.5} />
            </button>
          ) : (
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label={isOpen ? "Collapse sidebar" : "Expand sidebar"}
            >
              {isOpen ? <ChevronLeft size={18} strokeWidth={1.5} /> : <ChevronRight size={18} strokeWidth={1.5} />}
            </button>
          )}
        </div>

        {/* Navigation */}
        <div className={`flex-1 overflow-y-auto pb-6 ${expanded ? "px-2" : "px-2"}`}>
          {expanded && activeWorkspace && (
            <div className="mt-3 mb-1 px-1">
              <div className="flex items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1.5">
                <Building2 size={14} className="text-muted-foreground flex-shrink-0" />
                <select
                  aria-label="Switch workspace"
                  value={activeWorkspace.id}
                  onChange={async (e) => {
                    const nextId = e.target.value
                    if (nextId === "__new__") {
                      router.push("/onboarding")
                      return
                    }
                    await switchWorkspace(nextId)
                    router.refresh()
                  }}
                  className="w-full bg-transparent text-xs font-medium text-foreground focus:outline-none truncate"
                >
                  {workspaces.map((ws) => (
                    <option key={ws.id} value={ws.id}>
                      {ws.name} ({ws.plan})
                    </option>
                  ))}
                  <option value="__new__">+ New workspace...</option>
                </select>
              </div>
              <Link
                href={`/careers/${activeWorkspace.slug}`}
                target="_blank"
                className="mt-1.5 flex items-center justify-between px-1.5 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
              >
                <span className="truncate">Public careers board</span>
                <ExternalLink size={11} />
              </Link>
            </div>
          )}
          {!expanded && <div className="h-3" />}
          <SectionLabel>Workspace</SectionLabel>
          {renderNav(navItems)}
          {isAdmin && (
            <>
              <SectionLabel>Admin</SectionLabel>
              {renderNav(adminNavItems)}
            </>
          )}
          <SectionLabel>Account</SectionLabel>
          {renderNav(secondaryNavItems)}
        </div>

        {/* User */}
        <div className="flex flex-shrink-0 items-center gap-2.5 border-t border-border p-3">
          <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-secondary text-muted-foreground">
            <User size={16} strokeWidth={1.5} />
          </div>
          {expanded && (
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-medium">{profile?.name || "Loading..."}</div>
              <div className="truncate text-xs text-muted-foreground">{profile?.email || user?.email || "Loading..."}</div>
            </div>
          )}
          {expanded && (
            <button
              className="flex-shrink-0 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label="Sign out"
            >
              <LogOut size={16} strokeWidth={1.5} />
            </button>
          )}
        </div>
      </aside>
    </>
  )
}
