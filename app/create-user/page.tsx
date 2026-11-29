"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/context/auth-context"
import apiClient from "@/lib/api-client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { toast } from "sonner"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { useMediaQuery } from "@/hooks/use-media-query"

interface UserProfile {
  name: string
  email: string
}

export default function UserManagementPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const isMobile = useMediaQuery("(max-width: 768px)")
  const [profile, setProfile] = useState<UserProfile>({
    name: "",
    email: user?.email || ""
  })

  useEffect(() => {
    if (!user) {
      router.push("/auth")
    }
  }, [user, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      if (!user) throw new Error("No authenticated user")

      // Only identity/profile fields — roles are server-managed only.
      await apiClient.auth.updateUser({
        name: profile.name,
        email: profile.email || user.email || "",
        profile_complete: true
      })

      toast.success("Profile updated successfully")
      router.push("/upload-resume")
    } catch (error) {
      console.error("Error updating profile:", error)
      toast.error("Failed to update profile")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardSidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <div
        className="min-h-screen"
        style={{ marginLeft: isMobile ? 0 : isSidebarOpen ? "16rem" : "4.5rem" }}
        >
        <div className="mx-auto flex max-w-[1000px] items-center justify-center px-5 py-8 md:px-8">
          <div className="w-full max-w-md space-y-6 rounded-xl border border-border bg-card p-6">
            <div className="space-y-2 text-center">
              <h1 className="lp-serif text-2xl">Complete your profile</h1>
              <p className="text-muted-foreground">
                Please provide additional information to continue
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="name" className="text-sm font-medium">
                  Full Name
                </label>
                <Input
                  id="name"
                  placeholder="Enter your full name"
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-medium">
                  Email
                </label>
                <Input
                  id="email"
                  type="email"
                  value={profile.email}
                  disabled
                  className="bg-muted"
                />
              </div>

              <div className="space-y-2">
                <p className="text-xs text-muted-foreground">
                  Roles are assigned by an administrator.
                </p>
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={isLoading}
              >
                {isLoading ? "Saving..." : "Complete Profile"}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
