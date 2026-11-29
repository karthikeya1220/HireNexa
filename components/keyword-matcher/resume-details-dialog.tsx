"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Briefcase, GraduationCap, MapPin, Calendar, Download, Sparkles, Eye } from "lucide-react"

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

interface ResumeDetailsDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  resume: Resume | null
  onDownload: (fileUrl: string, filename: string) => void
  selectedKeywords: string[]
}

export function ResumeDetailsDialog({
  isOpen,
  onOpenChange,
  resume,
  onDownload,
  selectedKeywords,
}: ResumeDetailsDialogProps) {
  // Check if a skill matches any selected keyword
  const isHighlighted = (skill: string) => {
    if (!selectedKeywords.length) return false
    return selectedKeywords.some((keyword) => skill && skill.toLowerCase().includes(keyword.toLowerCase()))
  }

  // Open resume in new tab
  const openResumeInNewTab = (fileUrl: string) => {
    window.open(fileUrl, "_blank")
  }

  if (!resume) return null

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="lp-serif text-xl">
            {resume.analysis.name || "Candidate Resume"}
          </DialogTitle>
          <DialogDescription>Detailed information about this candidate&apos;s resume</DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Profile Summary */}
          {resume.analysis.profile_summary && (
            <div>
              <h3 className="mb-2 text-sm font-medium text-foreground">Profile summary</h3>
              <p className="text-muted-foreground">{resume.analysis.profile_summary}</p>
            </div>
          )}

          {/* Education */}
          {resume.analysis.education_details.length > 0 && (
            <div>
              <h3 className="mb-3 text-sm font-medium text-foreground">Education</h3>
              <div className="space-y-4">
                {resume.analysis.education_details.map((edu, idx) => (
                  <div
                    key={idx}
                    className="bg-muted/40 p-4 rounded-lg border border-border"
                  >
                    <div className="font-medium text-foreground">{edu.degree}</div>
                    {edu.major && <div className="text-muted-foreground">{edu.major}</div>}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mt-2 text-sm text-muted-foreground gap-2">
                      <div>{edu.institute}</div>
                      <div className="flex flex-wrap items-center gap-2">
                        {edu.location && (
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-muted-foreground" />
                            {edu.location}
                          </span>
                        )}
                        {edu.dates && (
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
                            {edu.dates}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Work Experience */}
          {resume.analysis.work_experience_details.length > 0 && (
            <div>
              <h3 className="mb-3 text-sm font-medium text-foreground">Work experience</h3>
              <div className="space-y-4">
                {resume.analysis.work_experience_details.map((exp, idx) => (
                  <div
                    key={idx}
                    className="bg-muted/40 p-4 rounded-lg border border-border"
                  >
                    <div className="font-medium text-foreground">{exp.title}</div>
                    <div className="text-muted-foreground">{exp.company}</div>
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mt-2 text-sm text-muted-foreground gap-2">
                      {exp.location && (
                        <div className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-muted-foreground" />
                          {exp.location}
                        </div>
                      )}
                      {exp.dates && (
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
                          {exp.dates}
                        </div>
                      )}
                    </div>
                    {exp.responsibilities && exp.responsibilities.length > 0 && (
                      <div className="mt-3">
                        <div className="text-sm font-medium text-muted-foreground mb-1">Responsibilities:</div>
                        <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1">
                          {exp.responsibilities.map((resp, respIdx) => (
                            <li key={respIdx}>{resp}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Skills */}
          <div>
            <h3 className="mb-3 text-sm font-medium text-foreground">Skills</h3>
            <div className="flex flex-wrap gap-2">
              {resume.analysis.key_skills.map((skill, idx) => (
                <Badge
                  key={idx}
                  className={`px-3 py-1 ${
                    isHighlighted(skill)
                      ? "border-[color:hsl(var(--accent)/0.4)] bg-[color:hsl(var(--accent)/0.08)] text-foreground"
                      : "border-border text-muted-foreground"
                  }`}
                >
                  {skill}
                </Badge>
              ))}
            </div>
          </div>

          {/* Resume Actions */}
          <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-4">
            <Button variant="ghost" onClick={() => onOpenChange(false)}>
              Close
            </Button>
            <Button variant="outline" onClick={() => openResumeInNewTab(resume.filelink)}>
              <Eye size={15} strokeWidth={1.5} className="mr-2" />
              View in new tab
            </Button>
            <Button onClick={() => onDownload(resume.filelink, resume.filename)}>
              <Download size={15} strokeWidth={1.5} className="mr-2" />
              Download resume
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

