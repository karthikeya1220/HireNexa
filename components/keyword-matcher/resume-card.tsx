"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Briefcase, GraduationCap, Clock, Eye, Download } from "lucide-react"

interface ResumeAnalysis {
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

interface Resume {
  filename: string
  filelink: string
  uploadedAt: Date
  analysis: ResumeAnalysis
}

interface ResumeCardProps {
  resume: Resume
  index: number
  selectedKeywords: string[]
  calculateMatchScore: (resume: Resume) => number
  onViewDetails: (resume: Resume) => void
  onDownload: (fileUrl: string, filename: string) => void
}

export function ResumeCard({
  resume,
  selectedKeywords,
  calculateMatchScore,
  onViewDetails,
  onDownload,
}: ResumeCardProps) {
  const [expandedSkills, setExpandedSkills] = useState(false)

  const educationDetails = resume?.analysis?.education_details || []
  const workExperienceDetails = resume?.analysis?.work_experience_details || []
  const keySkills = resume?.analysis?.key_skills || []
  const name = resume?.analysis?.name || "Unnamed candidate"
  const experienceYears = resume?.analysis?.experience_years

  const toggleExpandSkills = () => {
    setExpandedSkills(!expandedSkills)
  }

  const isHighlighted = (skill: string) => {
    if (!selectedKeywords.length) return false
    return selectedKeywords.some((keyword) => skill && skill.toLowerCase().includes(keyword.toLowerCase()))
  }

  const matchScore = selectedKeywords.length > 0 ? calculateMatchScore(resume) : null

  return (
    <Card className="overflow-hidden border-border bg-card transition-colors hover:border-muted-foreground/30">
      <div className="p-5">
        <div className="mb-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
          <div className="min-w-0">
            <h3 className="truncate text-base font-medium">{name}</h3>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted-foreground">
              {educationDetails[0]?.degree && (
                <span className="flex items-center gap-1.5">
                  <GraduationCap size={14} strokeWidth={1.5} />
                  {educationDetails[0].degree}
                </span>
              )}
              {workExperienceDetails[0]?.title && (
                <span className="flex items-center gap-1.5">
                  <Briefcase size={14} strokeWidth={1.5} />
                  {workExperienceDetails[0].title}
                </span>
              )}
              {experienceYears !== undefined && (
                <span className="flex items-center gap-1.5">
                  <Clock size={14} strokeWidth={1.5} />
                  {experienceYears} {experienceYears === 1 ? "year" : "years"} experience
                </span>
              )}
            </div>
          </div>

          {matchScore !== null && (
            <div className="flex flex-shrink-0 items-center gap-2.5">
              <Progress value={matchScore} className="h-1 w-20" />
              <span className="figure text-sm" style={{ color: "hsl(var(--accent))" }}>
                {matchScore}%
              </span>
            </div>
          )}
        </div>

        {/* Skills */}
        <div className="mt-4">
          <h4 className="mb-2 text-xs text-muted-foreground">Key skills</h4>
          <div className="flex flex-wrap gap-1.5">
            {keySkills
              .slice(0, expandedSkills ? keySkills.length : 8)
              .map((skill, idx) => (
                <Badge
                  key={idx}
                  variant="outline"
                  className={`px-2 py-0.5 text-xs font-normal ${
                    isHighlighted(skill)
                      ? "border-[color:hsl(var(--accent)/0.4)] bg-[color:hsl(var(--accent)/0.06)] text-foreground"
                      : "text-muted-foreground"
                  }`}
                >
                  {skill}
                </Badge>
              ))}

            {keySkills.length > 8 && !expandedSkills && (
              <button
                className="rounded-full px-2 py-0.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
                onClick={toggleExpandSkills}
              >
                +{keySkills.length - 8} more
              </button>
            )}
            {expandedSkills && (
              <button
                className="rounded-full px-2 py-0.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
                onClick={toggleExpandSkills}
              >
                Show less
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-border px-5 py-2.5">
        <span className="figure text-xs text-muted-foreground">
          Uploaded {resume.uploadedAt.toLocaleDateString()}
        </span>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" className="h-8 text-xs" onClick={() => onViewDetails(resume)}>
            <Eye size={14} strokeWidth={1.5} className="mr-1.5" />
            View details
          </Button>
          <Button size="sm" className="h-8 text-xs" onClick={() => onDownload(resume.filelink, resume.filename)}>
            <Download size={14} strokeWidth={1.5} className="mr-1.5" />
            Download
          </Button>
        </div>
      </div>
    </Card>
  )
}
