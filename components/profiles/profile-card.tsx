"use client"

import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { CalendarDays, Briefcase, GraduationCap, User } from "lucide-react"
import { useRouter } from "next/navigation"

interface ProfileCardProps {
  profile: {
    _id: string
    filename: string
    filelink: string
    uploaded_at: string
    aiAnalysis?: string
    analysis?: {
      name: string
      email: string
      key_skills: string[]
      education_details: Array<{
        degree: string
        major: string
        institute: string
        graduation_year?: string
        location?: string
      }>
      work_experience_details: Array<{
        company: string
        position: string
        dates: string
        responsibilities: string[]
        location?: string
      }>
      experience_years?: number
      profile_summary?: string
    }
    companyFeedback?: string[]
  }
}

export function ProfileCard({ profile }: ProfileCardProps) {
  const router = useRouter()

  const getProfileInfo = () => {
    if (profile.analysis) {
      const { name, email, key_skills, work_experience_details, education_details } = profile.analysis

      return {
        name: name || "Unnamed profile",
        email: email || "No email provided",
        latestRole: work_experience_details?.[0]?.position || "No position listed",
        latestCompany: work_experience_details?.[0]?.company || "No company listed",
        education: education_details?.[0]?.degree
          ? `${education_details[0].degree} in ${education_details[0].major || ""}`
          : "No education listed",
        institute: education_details?.[0]?.institute || "No institute listed",
        skills: key_skills || [],
      }
    }

    return {
      name: "Unnamed profile",
      email: "No email provided",
      latestRole: "No position listed",
      latestCompany: "No company listed",
      education: "No education listed",
      institute: "No institute listed",
      skills: [],
    }
  }

  const profileInfo = getProfileInfo()
  const uploadDate = new Date(profile.uploaded_at)
  const formattedDate = uploadDate.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })

  return (
    <Card
      className="cursor-pointer overflow-hidden border-border bg-card transition-colors hover:border-muted-foreground/30"
      onClick={() => router.push(`/profiles/${profile._id}`)}
    >
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-0.5">
            <h3 className="truncate text-base font-medium">{profileInfo.name}</h3>
            <p className="truncate text-[13px] text-muted-foreground">{profileInfo.email}</p>
          </div>
          <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <User size={16} strokeWidth={1.5} />
          </div>
        </div>

        <div className="mt-4 space-y-3">
          <div className="flex gap-2.5 text-[13px]">
            <Briefcase size={15} strokeWidth={1.5} className="mt-0.5 flex-shrink-0 text-muted-foreground" />
            <div className="min-w-0">
              <div className="truncate font-medium">{profileInfo.latestRole}</div>
              <div className="truncate text-muted-foreground">{profileInfo.latestCompany}</div>
            </div>
          </div>

          <div className="flex gap-2.5 text-[13px]">
            <GraduationCap size={15} strokeWidth={1.5} className="mt-0.5 flex-shrink-0 text-muted-foreground" />
            <div className="min-w-0">
              <div className="truncate font-medium">{profileInfo.education}</div>
              <div className="truncate text-muted-foreground">{profileInfo.institute}</div>
            </div>
          </div>
        </div>

        {profileInfo.skills.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {profileInfo.skills.slice(0, 3).map((skill, index) => (
              <Badge key={index} variant="outline" className="text-xs font-normal text-muted-foreground">
                {skill}
              </Badge>
            ))}
            {profileInfo.skills.length > 3 && (
              <Badge variant="outline" className="text-xs font-normal text-muted-foreground">
                +{profileInfo.skills.length - 3} more
              </Badge>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-1.5 border-t border-border px-5 py-2.5 text-xs text-muted-foreground">
        <CalendarDays size={13} strokeWidth={1.5} />
        <span className="figure">Uploaded {formattedDate}</span>
      </div>
    </Card>
  )
}
