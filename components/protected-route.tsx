"use client"

import { useAuth } from "@/context/auth-context"
import { usePathname, useRouter } from "next/navigation"
import { useEffect } from "react"

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading, workspaces, workspaceLoading } = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login")
      return
    }
    if (
      !loading &&
      !workspaceLoading &&
      user &&
      workspaces.length === 0 &&
      pathname !== "/onboarding"
    ) {
      router.push("/onboarding")
    }
  }, [user, loading, workspaceLoading, workspaces.length, pathname, router])

  if (loading || (user && workspaceLoading)) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return <>{children}</>
}