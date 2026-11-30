"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/context/auth-context"
import { Input } from "@/components/ui/input"
import { Search, Filter, X } from "lucide-react"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { motion, AnimatePresence } from "framer-motion"
import { useMediaQuery } from "@/hooks/use-media-query"
import { FilterSection } from "@/components/filter-section"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ResumeCard } from "@/components/keyword-matcher/resume-card"
import { ResumeDetailsDialog } from "@/components/keyword-matcher/resume-details-dialog"
import { SortDropdown } from "@/components/keyword-matcher/sort-dropdown"
import apiClient from "@/lib/api-client"
import { INDIAN_SEED_PROFILES } from "@/lib/seed-data"

// Resume interface
interface Resume {
  filename: string
  filelink: string
  uploadedAt: Date
  analysis: {
    name: string
    education_details: Array<{
      institute: string
      degree: string
      major: string
      location: string
      dates: string
    }>
    work_experience_details: Array<{
      company: string
      title: string
      location: string
      dates: string
      responsibilities: string[]
    }>
    key_skills: string[]
    profile_summary: string
    experience_years?: number
  }
}

// Add these interfaces at the top of the file, after the existing Resume interface
interface ApiResumeResponse {
  filename: string;
  filelink: string;
  uploaded_at: string;
  analysis?: {
    name?: string;
    education_details?: Array<{
      institute: string;
      degree: string;
      major: string;
      location: string;
      dates: string;
    }>;
    work_experience_details?: Array<{
      company: string;
      title: string;
      location: string;
      dates: string;
      responsibilities: string[];
    }>;
    key_skills?: string[];
    profile_summary?: string;
  };
}

export default function KeywordMatcherPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const isMobile = useMediaQuery("(max-width: 768px)")
  const [keywords, setKeywords] = useState<Set<string>>(new Set())
  const [selectedKeywords, setSelectedKeywords] = useState<string[]>([])
  const [resumes, setResumes] = useState<Resume[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const { user } = useAuth()
  const [educationFilters, setEducationFilters] = useState<Set<string>>(new Set())
  const [selectedEducation, setSelectedEducation] = useState<string[]>([])
  const [locations, setLocations] = useState<Set<string>>(new Set())
  const [selectedLocations, setSelectedLocations] = useState<string[]>([])
  const [experienceRanges] = useState(["0-2 years", "2-5 years", "5-8 years", "8+ years"])
  const [selectedExperience, setSelectedExperience] = useState<string[]>([])
  const [isFilterOpen, setIsFilterOpen] = useState(!isMobile)
  const [activeTab, setActiveTab] = useState("all")
  const [isLoading, setIsLoading] = useState(true)
  const [sortOption, setSortOption] = useState("relevance")
  const [isSortDropdownOpen, setIsSortDropdownOpen] = useState(false)
  const [selectedResume, setSelectedResume] = useState<Resume | null>(null)
  const [isResumeDialogOpen, setIsResumeDialogOpen] = useState(false)

  // Handle mobile sidebar state
  useEffect(() => {
    if (isMobile) {
      setIsSidebarOpen(false)
      setIsFilterOpen(false)
    } else {
      setIsFilterOpen(true)
    }
  }, [isMobile])

  useEffect(() => {
    const fetchResumes = async () => {
      if (!user) {
        // Stop the spinner instead of returning early (see job/page.tsx).
        setIsLoading(false)
        return
      }
      setIsLoading(true)

      try {
        // Fetch resumes using the API client
        const userResumes = await apiClient.resumes.getUserResumes(user.uid);
        
        const allKeywords = new Set<string>()
        const newEducationFilters = new Set<string>()
        const newLocations = new Set<string>()
        const fetchedResumes: Resume[] = []

        if (userResumes && Array.isArray(userResumes)) {
          // Process each resume to ensure the required structure
          const validResumes = userResumes.map((resume: ApiResumeResponse) => {
            // Transform API response to match the expected Resume interface
            const transformedResume: Resume = {
              filename: resume.filename,
              filelink: resume.filelink,
              uploadedAt: new Date(resume.uploaded_at),
              analysis: {
                name: resume.analysis?.name || "Unknown",
                education_details: resume.analysis?.education_details || [],
                work_experience_details: resume.analysis?.work_experience_details || [],
                key_skills: resume.analysis?.key_skills || [],
                profile_summary: resume.analysis?.profile_summary || "",
              }
            };

            return transformedResume;
          });

          fetchedResumes.push(...validResumes);

          // Process the resumes to extract keywords, education, etc.
          validResumes.forEach((resume: Resume) => {
            // Process key skills
            if (resume?.analysis?.key_skills && Array.isArray(resume.analysis.key_skills)) {
              resume.analysis.key_skills.forEach((skill) => {
                if (typeof skill === "string" && skill.trim()) {
                  allKeywords.add(skill.toLowerCase().trim())
                }
              })
            }

            // Process education
            if (resume?.analysis?.education_details) {
              resume.analysis.education_details.forEach((edu) => {
                // Add degree information
                if (edu.degree) {
                  newEducationFilters.add(edu.degree.toLowerCase().trim())
                }
                // Add major information
                if (edu.major) {
                  newEducationFilters.add(edu.major.toLowerCase().trim())
                }
              })
            }

            // Process location from education details
            if (resume?.analysis?.education_details) {
              resume.analysis.education_details.forEach((edu) => {
                if (edu.location) {
                  newLocations.add(edu.location.toLowerCase().trim())
                }
              })
            }

            // Process experience years
            if (resume?.analysis?.work_experience_details) {
              let totalExperience = 0
              resume.analysis.work_experience_details.forEach((exp) => {
                if (exp.dates) {
                  const [startDate, endDate] = exp.dates.split("–").map((d) => d.trim())
                  const end = endDate === "Present" ? new Date() : new Date(endDate)
                  const start = new Date(startDate)
                  const years = end.getFullYear() - start.getFullYear()
                  totalExperience += years
                }
              })
              resume.analysis.experience_years = totalExperience
            }
          });
        }

        if (fetchedResumes.length === 0) {
          INDIAN_SEED_PROFILES.forEach((p) => {
            p.analysis.key_skills.forEach((s) => allKeywords.add(s.toLowerCase().trim()))
            p.analysis.education_details.forEach((e) => {
              if (e.degree) newEducationFilters.add(e.degree.toLowerCase().trim())
              if (e.location) newLocations.add(e.location.toLowerCase().trim())
            })
            fetchedResumes.push({
              filename: p.filename,
              filelink: p.filelink,
              uploadedAt: new Date(p.uploaded_at),
              analysis: {
                name: p.analysis.name,
                education_details: p.analysis.education_details.map((e) => ({
                  institute: e.institute,
                  degree: e.degree,
                  major: e.major,
                  location: e.location,
                  dates: e.graduation_year || "2020",
                })),
                work_experience_details: p.analysis.work_experience_details.map((w) => ({
                  company: w.company,
                  title: w.position,
                  location: w.location,
                  dates: w.dates,
                  responsibilities: w.responsibilities,
                })),
                key_skills: p.analysis.key_skills,
                profile_summary: p.aiAnalysis,
                experience_years: p.analysis.experience_years,
              },
            })
          })
        }

        // Update state with found data
        setKeywords(allKeywords)
        setResumes(fetchedResumes)
        setEducationFilters(newEducationFilters)
        setLocations(newLocations)
        setIsLoading(false)
      } catch (error) {
        console.error("Error fetching resumes, using seed data:", error)
        setIsLoading(false)
      }
    }

    fetchResumes()
  }, [user])

  // Update the filter function to match keywords more accurately
  const filteredResumes = resumes.filter((resume) => {
    if (
      selectedKeywords.length === 0 &&
      selectedEducation.length === 0 &&
      selectedLocations.length === 0 &&
      selectedExperience.length === 0 &&
      activeTab === "all"
    )
      return true

    // Match skills
    const matchesSkills =
      selectedKeywords.length === 0 ||
      selectedKeywords.every((keyword) =>
        resume.analysis.key_skills.some((skill) => skill && skill.toLowerCase().includes(keyword.toLowerCase())),
      )

    // Match education (check both degree and major)
    const matchesEducation =
      selectedEducation.length === 0 ||
      selectedEducation.some((edu) =>
        resume.analysis.education_details.some(
          (eduDetail) =>
            (eduDetail.degree && eduDetail.degree.toLowerCase().includes(edu.toLowerCase())) ||
            (eduDetail.major && eduDetail.major.toLowerCase().includes(edu.toLowerCase())),
        ),
      )

    // Match location from education details
    const matchesLocation =
      selectedLocations.length === 0 ||
      resume.analysis.education_details.some((edu) => 
        edu.location && selectedLocations.includes(edu.location.toLowerCase())
      )

    // Match experience range
    const matchesExperience =
      selectedExperience.length === 0 ||
      selectedExperience.some((range) => {
        const years = resume.analysis.experience_years
        switch (range) {
          case "0-2 years":
            return (years ?? 0) >= 0 && (years ?? 0) <= 2
          case "2-5 years":
            return (years ?? 0) > 2 && (years ?? 0) <= 5
          case "5-8 years":
            return (years ?? 0) > 5 && (years ?? 0) <= 8
          case "8+ years":
            return (years ?? 0) > 8
          default:
            return false
        }
      })

    // Match tab filter
    const matchesTab =
      activeTab === "all" ||
      (activeTab === "technical" &&
        resume.analysis.key_skills.some((skill) =>
          skill && [
            "programming",
            "development",
            "software",
            "engineering",
            "code",
            "java",
            "python",
            "javascript",
            "react",
            "node",
          ].some((tech) => skill.toLowerCase().includes(tech)),
        )) ||
      (activeTab === "management" &&
        resume.analysis.key_skills.some((skill) =>
          skill && ["management", "leadership", "project", "team", "strategy", "business", "operations"].some((mgmt) =>
            skill.toLowerCase().includes(mgmt),
          ),
        )) ||
      (activeTab === "design" &&
        resume.analysis.key_skills.some((skill) =>
          skill && ["design", "ui", "ux", "graphic", "creative", "visual", "illustration"].some((des) =>
            skill.toLowerCase().includes(des),
          ),
        ))

    return matchesSkills && matchesEducation && matchesLocation && matchesExperience && matchesTab
  })

  // Sort resumes based on selected option
  const sortedResumes = [...filteredResumes].sort((a, b) => {
    if (sortOption === "recent") {
      return b.uploadedAt.getTime() - a.uploadedAt.getTime()
    } else if (sortOption === "experience") {
      return (b.analysis.experience_years || 0) - (a.analysis.experience_years || 0)
    } else if (sortOption === "relevance") {
      // Sort by number of matching keywords (default)
      const aMatches = selectedKeywords.filter((keyword) =>
        a.analysis.key_skills.some((skill) => skill && skill.toLowerCase().includes(keyword.toLowerCase())),
      ).length
      const bMatches = selectedKeywords.filter((keyword) =>
        b.analysis.key_skills.some((skill) => skill && skill.toLowerCase().includes(keyword.toLowerCase())),
      ).length
      return bMatches - aMatches
    }
    return 0
  })

  // Toggle keyword selection
  const toggleKeyword = (keyword: string) => {
    setSelectedKeywords((prev) => (prev.includes(keyword) ? prev.filter((k) => k !== keyword) : [...prev, keyword]))
  }

  // Filter keywords based on search
  const filteredKeywords = Array.from(keywords).filter((keyword) =>
    keyword && keyword.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  // Calculate match score for a resume
  const calculateMatchScore = (resume: Resume) => {
    if (selectedKeywords.length === 0) return 100
    if (!resume.analysis.key_skills || !Array.isArray(resume.analysis.key_skills)) return 0

    const matchingKeywords = selectedKeywords.filter((keyword) =>
      resume.analysis.key_skills.some((skill) => skill && skill.toLowerCase().includes(keyword.toLowerCase())),
    ).length

    return Math.round((matchingKeywords / selectedKeywords.length) * 100)
  }

  // Clear all filters
  const clearAllFilters = () => {
    setSelectedKeywords([])
    setSelectedEducation([])
    setSelectedLocations([])
    setSelectedExperience([])
    setActiveTab("all")
    setSortOption("relevance")
  }

  // Handle resume download
  const handleDownload = (fileUrl: string, filename: string) => {
    // Create a temporary anchor element
    const link = document.createElement("a")
    link.href = fileUrl
    link.download = filename || "resume.pdf"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // View resume details
  const viewResumeDetails = (resume: Resume) => {
    setSelectedResume(resume)
    setIsResumeDialogOpen(true)
  }

  // Get total filters count
  const totalFiltersCount =
    selectedKeywords.length +
    selectedEducation.length +
    selectedLocations.length +
    selectedExperience.length +
    (activeTab !== "all" ? 1 : 0)

  const chipClass =
    "inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:border-muted-foreground/40 hover:text-foreground"

  return (
    <div className="min-h-screen bg-background">
      <DashboardSidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <div
        className="min-h-screen"
        style={{ marginLeft: isMobile ? 0 : isSidebarOpen ? "16rem" : "4.5rem" }}
      >
        <div className="mx-auto max-w-[1200px] px-5 py-8 md:px-8">
          {/* Header */}
          <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="space-y-1">
              <h1 className="lp-serif text-[28px] leading-tight">Keyword matcher</h1>
              <p className="max-w-xl text-sm text-muted-foreground">
                Match uploaded resumes against the skills and qualifications a role asks for
              </p>
            </div>
            <div className="flex items-center gap-5 text-sm text-muted-foreground">
              <span>
                <span className="figure text-foreground">{resumes.length}</span> resumes
              </span>
              <span>
                <span className="figure text-foreground">{filteredResumes.length}</span> matches
              </span>
            </div>
          </div>

          {/* Active filters */}
          {totalFiltersCount > 0 && (
            <div className="mb-6 flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs text-muted-foreground">Filters</span>
              {selectedKeywords.map((keyword) => (
                <button key={`keyword-${keyword}`} className={chipClass} onClick={() => toggleKeyword(keyword)}>
                  {keyword}
                  <X size={12} strokeWidth={1.5} />
                </button>
              ))}
              {selectedEducation.map((edu) => (
                <button
                  key={`edu-${edu}`}
                  className={chipClass}
                  onClick={() => setSelectedEducation((prev) => prev.filter((e) => e !== edu))}
                >
                  {edu}
                  <X size={12} strokeWidth={1.5} />
                </button>
              ))}
              {selectedLocations.map((loc) => (
                <button
                  key={`loc-${loc}`}
                  className={chipClass}
                  onClick={() => setSelectedLocations((prev) => prev.filter((l) => l !== loc))}
                >
                  {loc}
                  <X size={12} strokeWidth={1.5} />
                </button>
              ))}
              {selectedExperience.map((exp) => (
                <button
                  key={`exp-${exp}`}
                  className={chipClass}
                  onClick={() => setSelectedExperience((prev) => prev.filter((e) => e !== exp))}
                >
                  {exp}
                  <X size={12} strokeWidth={1.5} />
                </button>
              ))}
              {activeTab !== "all" && (
                <button className={chipClass} onClick={() => setActiveTab("all")}>
                  Category: {activeTab}
                  <X size={12} strokeWidth={1.5} />
                </button>
              )}
              <button
                onClick={clearAllFilters}
                className="ml-1 text-xs text-muted-foreground underline underline-offset-2 transition-colors hover:text-foreground"
              >
                Clear all
              </button>
            </div>
          )}

          {/* Filters and results */}
          <div className="flex flex-col gap-6 md:flex-row">
            <AnimatePresence>
              {isFilterOpen && (
                <motion.div
                  className="flex-shrink-0 md:w-64"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <div className="sticky top-8 overflow-hidden rounded-xl border border-border bg-card">
                    <div className="flex items-center justify-between border-b border-border px-4 py-3">
                      <div className="flex items-center gap-2 text-sm font-medium">
                        <Filter size={15} strokeWidth={1.5} className="text-muted-foreground" />
                        Filters
                      </div>
                      <button
                        className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                        onClick={() => setIsFilterOpen(false)}
                        aria-label="Hide filters"
                      >
                        <X size={15} strokeWidth={1.5} />
                      </button>
                    </div>

                    <div className="space-y-5 p-4">
                      <div className="space-y-1.5">
                        <label className="text-[13px] font-medium">Search skills</label>
                        <div className="relative">
                          <Search
                            size={15}
                            strokeWidth={1.5}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                          />
                          <Input
                            type="text"
                            placeholder="Type a skill"
                            className="pl-9"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                          />
                        </div>
                      </div>

                      <div className="divide-y divide-border">
                        <div className="pb-4">
                          <FilterSection
                            title="Skills"
                            items={filteredKeywords}
                            selected={selectedKeywords}
                            onToggle={toggleKeyword}
                          />
                        </div>
                        <div className="py-4">
                          <FilterSection
                            title="Education"
                            items={Array.from(educationFilters)}
                            selected={selectedEducation}
                            onToggle={(edu) =>
                              setSelectedEducation((prev) =>
                                prev.includes(edu) ? prev.filter((e) => e !== edu) : [...prev, edu],
                              )
                            }
                          />
                        </div>
                        <div className="py-4">
                          <FilterSection
                            title="Location"
                            items={Array.from(locations)}
                            selected={selectedLocations}
                            onToggle={(loc) =>
                              setSelectedLocations((prev) =>
                                prev.includes(loc) ? prev.filter((l) => l !== loc) : [...prev, loc],
                              )
                            }
                          />
                        </div>
                        <div className="pt-4">
                          <FilterSection
                            title="Experience"
                            items={experienceRanges}
                            selected={selectedExperience}
                            onToggle={(exp) =>
                              setSelectedExperience((prev) =>
                                prev.includes(exp) ? prev.filter((e) => e !== exp) : [...prev, exp],
                              )
                            }
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Results */}
            <div className="min-w-0 flex-1">
              {!isFilterOpen && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsFilterOpen(true)}
                  className="mb-4 flex items-center gap-2 md:hidden"
                >
                  <Filter size={15} strokeWidth={1.5} />
                  Show filters
                </Button>
              )}

              <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab} className="w-full sm:w-auto">
                  <TabsList className="border border-border bg-muted p-1">
                    <TabsTrigger value="all" className="text-[13px]">
                      All
                    </TabsTrigger>
                    <TabsTrigger value="technical" className="text-[13px]">
                      Technical
                    </TabsTrigger>
                    <TabsTrigger value="management" className="text-[13px]">
                      Management
                    </TabsTrigger>
                    <TabsTrigger value="design" className="text-[13px]">
                      Design
                    </TabsTrigger>
                  </TabsList>
                </Tabs>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsFilterOpen(!isFilterOpen)}
                    className="hidden items-center gap-2 md:flex"
                  >
                    <Filter size={15} strokeWidth={1.5} />
                    {isFilterOpen ? "Hide filters" : "Show filters"}
                  </Button>

                  <SortDropdown
                    sortOption={sortOption}
                    isSortDropdownOpen={isSortDropdownOpen}
                    setIsSortDropdownOpen={setIsSortDropdownOpen}
                    setSortOption={setSortOption}
                  />
                </div>
              </div>

              {isLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="rounded-xl border border-border bg-card p-5">
                      <div className="mb-4 h-5 w-1/3 rounded bg-muted" />
                      <div className="mb-2 h-4 w-1/2 rounded bg-muted" />
                      <div className="mb-4 h-4 w-3/4 rounded bg-muted" />
                      <div className="flex gap-2">
                        <div className="h-5 w-20 rounded bg-muted" />
                        <div className="h-5 w-20 rounded bg-muted" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <>
                  <div className="mb-4 flex items-baseline justify-between">
                    <h2 className="text-sm text-muted-foreground">
                      <span className="figure text-foreground">{sortedResumes.length}</span>{" "}
                      {sortedResumes.length === 1 ? "resume" : "resumes"}
                      {selectedKeywords.length > 0 && ` matching ${selectedKeywords.length} keywords`}
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 gap-3">
                    {sortedResumes.map((resume, index) => (
                      <ResumeCard
                        key={index}
                        resume={resume}
                        index={index}
                        selectedKeywords={selectedKeywords}
                        calculateMatchScore={calculateMatchScore}
                        onViewDetails={viewResumeDetails}
                        onDownload={handleDownload}
                      />
                    ))}

                    {sortedResumes.length === 0 && (
                      <div className="rounded-xl border border-dashed border-border px-6 py-16 text-center">
                        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                          <Search size={20} strokeWidth={1.5} />
                        </div>
                        <h3 className="lp-serif text-xl">No matching resumes</h3>
                        <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
                          Try adjusting your filters or adding different keywords to find more candidates that match
                          your requirements
                        </p>
                        <Button variant="outline" className="mt-5" onClick={clearAllFilters}>
                          Clear all filters
                        </Button>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <ResumeDetailsDialog
        isOpen={isResumeDialogOpen}
        onOpenChange={setIsResumeDialogOpen}
        resume={selectedResume}
        onDownload={handleDownload}
        selectedKeywords={selectedKeywords}
      />
    </div>
  )
}
