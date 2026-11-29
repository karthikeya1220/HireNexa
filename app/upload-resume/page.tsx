"use client"

import { useState, useEffect } from "react"
import { FileText, ChevronRight, Search, BarChart2, Upload, Clock, Award, Sun, Moon } from "lucide-react"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { DragDropUpload } from "@/components/drag-drop-upload"
import { useMobile } from "@/hooks/use-mobile"
import { ProtectedRoute } from "@/components/protected-route"
import { useAuth } from "@/context/auth-context"
import { UserDropdown } from "@/components/user-dropdown"
import Link from "next/link"
import { useTheme } from "next-themes"
import { RecentFileCard } from "@/components/recent-file-card"
import apiClient from "@/lib/api-client"

// Define the RecentUpload interface
interface RecentUpload {
  id: string
  filename: string
  date: string
  fileSize: string
  fileType: "pdf" | "docx" | "doc"
  matchScore?: number
}

export default function UploadResumePage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const isMobile = useMobile()
  const { user } = useAuth()
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [recentUploads, setRecentUploads] = useState<RecentUpload[]>([])
  const [isLoadingUploads, setIsLoadingUploads] = useState(true)

  // Ensure theme toggle only renders client-side
  useEffect(() => {
    setMounted(true)
  }, [])

  // Close sidebar by default on mobile
  useEffect(() => {
    if (isMobile) {
      setIsSidebarOpen(false)
    }
  }, [isMobile])

  // Fetch recent uploads via the API
  useEffect(() => {
    const fetchRecentUploads = async () => {
      if (!user) return

      setIsLoadingUploads(true)
      try {
        const data = await apiClient.resumes.getUserResumes(user.uid)
        const rows = (data as Array<{
          _id: string
          filename: string
          uploaded_at: string
        }>) || []

        const uploads: RecentUpload[] = rows.slice(0, 5).map((row) => {
          // Format the date
          const uploadDate = row.uploaded_at ? new Date(row.uploaded_at) : new Date()
          const formattedDate = formatDate(uploadDate)

          // Format the file size (mock for now)
          const fileSize = "250 KB" // This would ideally come from the actual file metadata

          // Determine file type from filename
          const filename = row.filename || "Unknown"
          const fileExtension = filename.split(".").pop()?.toLowerCase()
          const fileType = fileExtension === "pdf" ? "pdf" : fileExtension === "docx" ? "docx" : "doc"

          // Calculate match score (mock for now)
          const matchScore = Math.floor(Math.random() * 30) + 70 // Random score between 70-100

          return {
            id: row._id,
            filename,
            date: formattedDate,
            fileSize,
            fileType: fileType as "pdf" | "docx" | "doc",
            matchScore,
          }
        })

        setRecentUploads(uploads)
      } catch (error) {
        console.error("Error fetching recent uploads:", error)
      } finally {
        setIsLoadingUploads(false)
      }
    }

    if (user) {
      fetchRecentUploads()
    }
  }, [user])

  // Format date helper function
  const formatDate = (date: Date): string => {
    const now = new Date()
    const diff = now.getTime() - date.getTime()

    // If less than a minute ago
    if (diff < 60 * 1000) {
      return "Just now"
    }

    // If less than an hour ago
    if (diff < 60 * 60 * 1000) {
      const minutes = Math.floor(diff / (60 * 1000))
      return `${minutes} minute${minutes !== 1 ? "s" : ""} ago`
    }

    // If today
    if (date.toDateString() === now.toDateString()) {
      return `Today, ${date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
    }

    // If yesterday
    const yesterday = new Date(now)
    yesterday.setDate(now.getDate() - 1)
    if (date.toDateString() === yesterday.toDateString()) {
      return `Yesterday, ${date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
    }

    // Otherwise show full date
    return date.toLocaleDateString() + ", " + date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-background">
        <DashboardSidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

        <div
          className="min-h-screen"
          style={{ marginLeft: isMobile ? 0 : isSidebarOpen ? "16rem" : "4.5rem" }}
        >
          <main className="mx-auto max-w-[1200px] px-5 py-8 md:px-8">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-1">
                <h1 className="lp-serif text-[28px] leading-tight">Analyze a resume</h1>
                <p className="max-w-xl text-sm text-muted-foreground">
                  Upload a file to check how it parses, how it scores against a role, and where it falls short
                </p>
              </div>

              <div className="flex items-center gap-2">
                {mounted && (
                  <button
                    onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    aria-label="Toggle theme"
                  >
                    {theme === "dark" ? <Sun size={16} strokeWidth={1.5} /> : <Moon size={16} strokeWidth={1.5} />}
                  </button>
                )}
                {user && <UserDropdown user={user} />}
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              <div className="md:col-span-2">
                <DragDropUpload />

                <div className="mt-8">
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="text-sm font-medium">Recent uploads</h2>
                    <Link
                      href="/upload-resume/all-resumes"
                      className="flex items-center text-[13px] text-muted-foreground transition-colors hover:text-foreground"
                    >
                      View all
                      <ChevronRight size={14} strokeWidth={1.5} className="ml-1" />
                    </Link>
                  </div>

                  {isLoadingUploads ? (
                    <div className="space-y-3">
                      {[1, 2].map((i) => (
                        <div key={i} className="rounded-xl border border-border bg-card p-4">
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-3">
                              <div className="h-9 w-9 rounded-lg bg-muted" />
                              <div className="space-y-2">
                                <div className="h-4 w-40 rounded bg-muted" />
                                <div className="h-3 w-24 rounded bg-muted" />
                              </div>
                            </div>
                            <div className="h-8 w-12 rounded bg-muted" />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : recentUploads.length > 0 ? (
                    <div className="grid gap-3">
                      {recentUploads.map((file) => (
                        <RecentFileCard
                          key={file.id}
                          filename={file.filename}
                          date={file.date}
                          fileSize={file.fileSize}
                          fileType={file.fileType}
                          matchScore={file.matchScore}
                          id={file.id}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-xl border border-dashed border-border px-6 py-12 text-center">
                      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                        <Upload size={20} strokeWidth={1.5} />
                      </div>
                      <h3 className="text-base font-medium">No recent uploads</h3>
                      <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
                        Upload your first resume to see how it reads against a job&apos;s requirements
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <aside className="space-y-6">
                <div className="rounded-xl border border-border bg-card p-5">
                  <h3 className="mb-1 text-sm font-medium">What you get</h3>
                  <p className="mb-4 text-[13px] text-muted-foreground">
                    Every upload is read once and scored the same way
                  </p>

                  <div className="space-y-4">
                    <div className="flex gap-3">
                      <FileText size={16} strokeWidth={1.5} className="mt-0.5 flex-shrink-0 text-muted-foreground" />
                      <div>
                        <h4 className="text-[13px] font-medium">Parsing check</h4>
                        <p className="text-[13px] text-muted-foreground">Whether an ATS can read the file cleanly</p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <Search size={16} strokeWidth={1.5} className="mt-0.5 flex-shrink-0 text-muted-foreground" />
                      <div>
                        <h4 className="text-[13px] font-medium">Keyword analysis</h4>
                        <p className="text-[13px] text-muted-foreground">Missing keywords for the role you are targeting</p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <BarChart2 size={16} strokeWidth={1.5} className="mt-0.5 flex-shrink-0 text-muted-foreground" />
                      <div>
                        <h4 className="text-[13px] font-medium">Content scoring</h4>
                        <p className="text-[13px] text-muted-foreground">Section-by-section scoring against the posting</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-border bg-card p-5">
                  <h3 className="mb-4 text-sm font-medium">Before you upload</h3>

                  <ul className="space-y-3 text-[13px]">
                    <li className="flex gap-3">
                      <Clock size={15} strokeWidth={1.5} className="mt-0.5 flex-shrink-0 text-muted-foreground" />
                      <span className="text-muted-foreground">Use a clean format that parses without images or tables</span>
                    </li>
                    <li className="flex gap-3">
                      <Award size={15} strokeWidth={1.5} className="mt-0.5 flex-shrink-0 text-muted-foreground" />
                      <span className="text-muted-foreground">Quantify achievements rather than listing duties</span>
                    </li>
                    <li className="flex gap-3">
                      <FileText size={15} strokeWidth={1.5} className="mt-0.5 flex-shrink-0 text-muted-foreground" />
                      <span className="text-muted-foreground">Tailor one resume per role you apply to</span>
                    </li>
                  </ul>
                </div>
              </aside>
            </div>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  )
}
