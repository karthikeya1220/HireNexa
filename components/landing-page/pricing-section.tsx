import Link from "next/link"
import { Check, ArrowRight } from "lucide-react"

const TIERS = [
  {
    name: "Starter",
    price: "$0",
    period: "forever",
    description: "For founders and small teams making their first key hires.",
    features: [
      "1 team seat",
      "2 active job postings",
      "50 AI resume analyses / month",
      "Public candidate portal & scorecards",
    ],
    cta: "Start free",
    href: "/login",
    featured: false,
  },
  {
    name: "Growth",
    price: "$79",
    period: "/ month",
    description: "For growing recruiting teams hiring across multiple roles.",
    features: [
      "Up to 5 team seats (RBAC)",
      "15 active job postings",
      "500 AI resume analyses / month",
      "Interview hub, offers & e-signatures",
      "Branded public careers board",
    ],
    cta: "Start Growth",
    href: "/login",
    featured: true,
  },
  {
    name: "Enterprise",
    price: "$249",
    period: "/ month",
    description: "For scaling organizations needing full control and auditability.",
    features: [
      "Unlimited team seats & roles",
      "Unlimited active job postings",
      "2,500 AI resume analyses / month",
      "Workspace audit logs & multi-org",
      "Priority support & custom onboarding",
    ],
    cta: "Get Enterprise",
    href: "/login",
    featured: false,
  },
]

export function PricingSection() {
  return (
    <section id="pricing" className="border-t border-[color:var(--lp-line)] bg-[var(--lp-canvas)] py-20">
      <div className="mx-auto max-w-[1240px] px-6 lg:px-8">
        <div className="max-w-2xl space-y-3">
          <p className="lp-mono text-[11px] uppercase tracking-[0.14em] text-[var(--lp-ink-3)]">
            Pricing
          </p>
          <h2 className="lp-serif text-3xl sm:text-4xl text-[var(--lp-ink)]">
            Simple, predictable plans that scale with your hiring.
          </h2>
          <p className="text-[15px] leading-relaxed text-[var(--lp-ink-2)]">
            Start free with your first two roles. Upgrade your workspace anytime from Settings.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {TIERS.map((tier) => (
            <div
              key={tier.name}
              className={`flex flex-col justify-between rounded-xl border p-6 ${
                tier.featured
                  ? "border-[var(--lp-ink)] bg-white shadow-sm"
                  : "border-[color:var(--lp-line)] bg-white/60"
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold text-[var(--lp-ink)]">{tier.name}</h3>
                  {tier.featured && (
                    <span className="rounded-full bg-[var(--lp-ink)] px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-white">
                      Popular
                    </span>
                  )}
                </div>
                <div className="mt-4 flex items-baseline gap-1.5">
                  <span className="lp-serif text-4xl text-[var(--lp-ink)]">{tier.price}</span>
                  <span className="text-xs text-[var(--lp-ink-3)]">{tier.period}</span>
                </div>
                <p className="mt-2 text-[13px] text-[var(--lp-ink-2)]">{tier.description}</p>

                <ul className="mt-6 space-y-2.5 text-[13px] text-[var(--lp-ink-2)]">
                  {tier.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <Check className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href={tier.href}
                className={`mt-8 inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
                  tier.featured
                    ? "bg-[var(--lp-ink)] text-white hover:opacity-90"
                    : "border border-[color:var(--lp-line)] text-[var(--lp-ink)] hover:bg-black/5"
                }`}
              >
                {tier.cta}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
