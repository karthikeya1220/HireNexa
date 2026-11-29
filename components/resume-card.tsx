"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { FileText, Download, Eye, Calendar, GraduationCap, Briefcase } from "lucide-react"

interface ResumeCardProps {
  candidateName: string
  uploadDate: string
  fileUrl: string
  education?: string
  experience?: number
}

export function ResumeCard({ candidateName, uploadDate, fileUrl, education, experience }: ResumeCardProps) {
  return (
    <Card className="overflow-hidden border-border bg-card transition-colors duration-150 hover:border-muted-foreground/30">
      <CardContent className="p-0">
        <div className="p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
            <div>
              <h3 className="text-lg font-medium text-foreground">
                {candidateName || "Unnamed Candidate"}
              </h3>
              <div className="flex flex-wrap items-center gap-3 mt-1 text-sm text-muted-foreground">
                {education && (
                  <div className="flex items-center gap-1">
                    <GraduationCap className="w-3.5 h-3.5 text-muted-foreground" />
                    <span>{education}</span>
                  </div>
                )}
                {experience !== undefined && (
                  <div className="flex items-center gap-1">
                    <Briefcase className="w-3.5 h-3.5 text-muted-foreground" />
                    <span>
                      {experience} {experience === 1 ? "year" : "years"} experience
                    </span>
                  </div>
                )}
                <div className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-[color:hsl(var(--positive))]" />
                  <span>Uploaded {uploadDate}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="p-3 flex items-center justify-between bg-muted/40 border-t border-border">
          <Badge variant="outline" className="bg-white/50 dark:bg-black/20 border-border">
            <FileText className="w-3.5 h-3.5 mr-1 text-muted-foreground" />
            Resume
          </Badge>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="h-8 text-xs border-border hover:bg-muted"
            >
              <Eye className="w-3.5 h-3.5 mr-1.5" />
              View
            </Button>
            <Button
              size="sm"
              className="h-8 text-xs"
              onClick={() => window.open(fileUrl, "_blank")}
            >
              <Download className="w-3.5 h-3.5 mr-1.5" />
              Download
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

