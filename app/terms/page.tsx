import Link from "next/link"

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-background py-16 px-6">
      <div className="max-w-3xl mx-auto space-y-6">
        <Link href="/" className="text-xs text-muted-foreground hover:text-foreground">
          ← Back to HireNexa
        </Link>
        <h1 className="lp-serif text-4xl text-foreground">Terms of Service</h1>
        <p className="text-xs text-muted-foreground">Last updated: December 1, 2026</p>

        <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
          <p>
            By creating a HireNexa workspace or using our recruiting platform, you agree to these Terms of Service on
            behalf of yourself and your organization.
          </p>
          <h2 className="text-base font-semibold text-foreground pt-2">1. Subscriptions &amp; Billing</h2>
          <p>
            Paid plans (Growth and Enterprise) are billed monthly or annually via Stripe. You may upgrade, downgrade, or
            cancel at any time from your workspace Billing Portal.
          </p>
          <h2 className="text-base font-semibold text-foreground pt-2">2. Acceptable Use</h2>
          <p>
            You are responsible for ensuring you have lawful consent to process candidate resumes and personal
            information uploaded to your workspace, and for all hiring decisions made using the platform.
          </p>
          <h2 className="text-base font-semibold text-foreground pt-2">3. Availability</h2>
          <p>
            We strive for continuous availability and reserve the right to perform scheduled maintenance with advance
            notice where practicable.
          </p>
        </div>
      </div>
    </div>
  )
}
