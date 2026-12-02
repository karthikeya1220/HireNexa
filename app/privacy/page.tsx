import Link from "next/link"

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background py-16 px-6">
      <div className="max-w-3xl mx-auto space-y-6">
        <Link href="/" className="text-xs text-muted-foreground hover:text-foreground">
          ← Back to HireNexa
        </Link>
        <h1 className="lp-serif text-4xl text-foreground">Privacy Policy</h1>
        <p className="text-xs text-muted-foreground">Last updated: December 1, 2026</p>

        <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
          <p>
            HireNexa processes workspace account data, job postings, candidate resumes, interview scorecards, and offer
            records solely to provide applicant tracking and recruiting services to your organization.
          </p>
          <h2 className="text-base font-semibold text-foreground pt-2">1. Tenant Data Isolation</h2>
          <p>
            Every organization&apos;s jobs, candidates, resumes, interviews, and offers are logically isolated by
            workspace ID. Only authenticated members of your workspace can access your recruiting data.
          </p>
          <h2 className="text-base font-semibold text-foreground pt-2">2. AI Processing</h2>
          <p>
            Resume parsing and match scoring are executed server-side via Google Gemini APIs. Candidate data is never
            shared across customer workspaces.
          </p>
          <h2 className="text-base font-semibold text-foreground pt-2">3. Data Retention &amp; Deletion</h2>
          <p>
            Workspace owners and administrators may delete job postings, candidate records, and uploaded resumes at any
            time, or request full workspace deletion by contacting support.
          </p>
        </div>
      </div>
    </div>
  )
}
