"use client"

import React, { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { toast } from "sonner"
import { Mail, Sparkles, Send, Clock, Calendar, CheckCircle2, ChevronRight, Copy } from "lucide-react"

interface CandidateEmailSequenceDialogProps {
  isOpen: boolean
  onClose: () => void
  candidateName: string
  candidateEmail: string
  jobTitle: string
  companyName: string
}

export function CandidateEmailSequenceDialog({
  isOpen,
  onClose,
  candidateName,
  candidateEmail,
  jobTitle,
  companyName,
}: CandidateEmailSequenceDialogProps) {
  const [activeStep, setActiveStep] = useState<1 | 2 | 3>(1)
  const [bookingLink, setBookingLink] = useState("https://cal.com/hirenexa/30min")
  const [isSending, setIsSending] = useState(false)

  const steps = [
    {
      step: 1,
      title: "Step 1: Initial Pitch",
      timing: "Day 1 (Immediate)",
      subject: `Exciting opportunity: ${jobTitle} at ${companyName}`,
      body: `Hi ${candidateName},

I came across your profile and was really impressed by your background in modern engineering. We're currently growing our team at ${companyName} and looking for a ${jobTitle} to lead some of our core initiatives.

Given your background, I thought you'd be a natural fit for what we're building. 

Would you be open to a brief 20-minute introductory call this week? You can pick a convenient time on my calendar here:
${bookingLink}

Best regards,
Talent Team, ${companyName}`,
    },
    {
      step: 2,
      title: "Step 2: Value Proposition & Context",
      timing: "Day 4 (Follow-up)",
      subject: `Quick follow-up regarding ${jobTitle} at ${companyName}`,
      body: `Hi ${candidateName},

Just following up on my note from earlier this week. I know your inbox gets crowded, so I wanted to share a bit more context about what makes this ${jobTitle} role unique:

- High ownership over architecture and key deliverables
- Competitive compensation, meaningful equity, and flexible remote work
- Direct collaboration with experienced founders and engineering leaders

If you're curious to learn more, let's grab 15 minutes: ${bookingLink}

Best,
Talent Team`,
    },
    {
      step: 3,
      title: "Step 3: Friendly Check-in & Last Call",
      timing: "Day 8 (Re-engagement)",
      subject: `Closing the loop - ${jobTitle} at ${companyName}`,
      body: `Hi ${candidateName},

I understand you may be fully occupied with your current projects or not exploring new opportunities right now. 

I won't keep following up, but if timing aligns in the future, please feel free to reach out anytime or keep in touch on LinkedIn. If you change your mind this week, my calendar is always open: ${bookingLink}

Wishing you all the best in your current endeavors!

Warmly,
Talent Team, ${companyName}`,
    },
  ]

  const currentStepData = steps[activeStep - 1]

  const handleCopy = () => {
    navigator.clipboard.writeText(`Subject: ${currentStepData.subject}\n\n${currentStepData.body}`)
    toast.success(`Step ${activeStep} email copied to clipboard!`)
  }

  const handleStartCadence = () => {
    setIsSending(true)
    setTimeout(() => {
      setIsSending(false)
      toast.success(`3-step outreach sequence enrolled for ${candidateName} (${candidateEmail})!`)
      onClose()
    }, 600)
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <Mail className="w-5 h-5 text-primary" />
            Automated Outreach Cadence: {candidateName}
          </DialogTitle>
          <DialogDescription className="text-xs">
            Multi-touch recruiter sequences designed to maximize candidate reply rates.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2 text-xs">
          {/* Step Selector Pills */}
          <div className="grid grid-cols-3 gap-2">
            {steps.map((s) => (
              <button
                key={s.step}
                type="button"
                onClick={() => setActiveStep(s.step as any)}
                className={`rounded-lg border p-2.5 text-left transition-colors ${
                  activeStep === s.step
                    ? "border-primary bg-primary/10 text-primary font-medium"
                    : "border-border/60 hover:bg-muted text-muted-foreground"
                }`}
              >
                <div className="text-[11px] font-semibold">{s.title}</div>
                <div className="text-[10px] opacity-80 mt-0.5">{s.timing}</div>
              </button>
            ))}
          </div>

          <div>
            <label className="font-medium text-foreground block mb-1">Subject Line</label>
            <Input value={currentStepData.subject} readOnly className="text-xs font-medium" />
          </div>

          <div>
            <label className="font-medium text-foreground block mb-1">Email Body</label>
            <Textarea
              rows={8}
              value={currentStepData.body}
              readOnly
              className="font-mono text-[11px] bg-muted/30"
            />
          </div>

          <div className="rounded-lg border border-border/60 bg-muted/20 p-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Calendar size={13} className="text-primary" />
              <span>Embedded Scheduling Link:</span>
            </div>
            <span className="font-mono text-primary font-medium">{bookingLink}</span>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" size="sm" className="text-xs gap-1" onClick={handleCopy}>
            <Copy size={13} /> Copy Email
          </Button>
          <Button size="sm" className="text-xs gap-1.5" onClick={handleStartCadence} disabled={isSending}>
            <Send size={13} /> Enroll in 3-Day Cadence
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
