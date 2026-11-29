import { Check, Circle, Minus } from "lucide-react"
import { Stamp } from "@/components/landing-page/stamp"

const ledger = [
  {
    asks: "5+ years of Go",
    says: "Backend engineer at Zeta, 2019 to 2023. Billing and identity services in Go.",
    verdict: "matched" as const,
  },
  {
    asks: "Kubernetes at scale",
    says: "Owned three production clusters and the on-call rota.",
    verdict: "matched" as const,
  },
  {
    asks: "Event-driven architecture",
    says: "Rebuilt the order pipeline around a message bus.",
    verdict: "matched" as const,
  },
  {
    asks: "Lead a small team",
    says: "Led four engineers since 2022, ran hiring and reviews.",
    verdict: "matched" as const,
  },
  {
    asks: "Kafka in production",
    says: "Kafka appears in the skills list only, with no project behind it.",
    verdict: "partial" as const,
  },
  {
    asks: "Terraform",
    says: "Not mentioned anywhere in the file.",
    verdict: "missing" as const,
  },
]

function VerdictIcon({ verdict }: { verdict: (typeof ledger)[number]["verdict"] }) {
  if (verdict === "matched") {
    return <Check size={16} strokeWidth={1.5} className="text-[var(--lp-positive)]" />
  }
  if (verdict === "partial") {
    return <Circle size={16} strokeWidth={1.5} className="text-[var(--lp-accent)]" />
  }
  return <Minus size={16} strokeWidth={1.5} className="text-[var(--lp-ink-3)]" />
}

export function ScoringSection() {
  return (
    <section id="scoring" className="border-y border-[color:var(--lp-line)] bg-[var(--lp-surface)]">
      <div className="mx-auto max-w-[1240px] px-6 py-20 lg:px-8 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          <div>
            <p className="lp-mono text-[12px] leading-5 text-[var(--lp-ink-3)]">Scoring</p>
            <h2 className="lp-serif mt-4 text-[34px] leading-[1.08] tracking-[-0.02em] sm:text-[40px]">
              A percentage you can open.
            </h2>
            <p className="mt-5 text-[16px] leading-[1.65] text-[var(--lp-ink-2)]">
              The number on the card is the summary. The rows under it are the argument: what the posting asked for,
              what the resume actually says, and where the two did not meet.
            </p>
            <p className="mt-4 text-[16px] leading-[1.65] text-[var(--lp-ink-2)]">
              A skill in a list earns less than two years of shipping it. A requirement with nothing behind it says so
              instead of quietly counting against the candidate.
            </p>
            <p className="mt-6 border-l-2 border-[color:var(--lp-line-strong)] pl-4 text-[14px] leading-[1.65] text-[var(--lp-ink-3)]">
              Scores order the pile; they do not close a role. Interview scorecards and the panel debrief decide, with
              the same rule: criteria, ratings, and the places the panel disagreed.
            </p>
          </div>

          <div className="lp-card overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
              <div>
                <p className="text-[14px] font-medium leading-5">Senior backend engineer</p>
                <p className="lp-mono mt-1 text-[11px] leading-4 text-[var(--lp-ink-3)]">
                  Priya Raman &middot; 6 requirements
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="lp-mono text-[11px] leading-4 text-[var(--lp-ink-3)]">5 of 6 matched</span>
                <Stamp score={92} />
              </div>
            </div>

            <div className="hidden grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_96px] gap-4 border-y border-[color:var(--lp-line)] bg-[var(--lp-raised)] px-5 py-2 md:grid">
              <span className="text-[11px] text-[var(--lp-ink-3)]">The posting asks</span>
              <span className="text-[11px] text-[var(--lp-ink-3)]">The resume says</span>
              <span className="text-right text-[11px] text-[var(--lp-ink-3)]">Verdict</span>
            </div>

            <ul>
              {ledger.map((row) => {
                const isMissing = row.verdict === "missing"
                return (
                  <li
                    key={row.asks}
                    className="grid gap-1 border-b border-[color:var(--lp-line)] px-5 py-3.5 last:border-b-0 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_96px] md:items-start md:gap-4"
                  >
                    <span className="text-[13px] leading-5 text-[var(--lp-ink)]">{row.asks}</span>
                    <span
                      className={
                        isMissing
                          ? "text-[12px] leading-[1.55] text-[var(--lp-ink-3)]"
                          : "text-[12px] leading-[1.55] text-[var(--lp-ink-2)]"
                      }
                    >
                      {row.says}
                    </span>
                    <span className="mt-1 flex items-center gap-1.5 md:mt-0 md:justify-end">
                      <VerdictIcon verdict={row.verdict} />
                      <span
                        className={
                          row.verdict === "partial"
                            ? "lp-mono text-[11px] text-[var(--lp-accent)]"
                            : "lp-mono text-[11px] text-[var(--lp-ink-3)]"
                        }
                      >
                        {row.verdict}
                      </span>
                    </span>
                  </li>
                )
              })}
            </ul>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[color:var(--lp-line)] bg-[var(--lp-raised)] px-5 py-3">
              <p className="lp-mono text-[11px] leading-4 text-[var(--lp-ink-3)]">
                Parsed from priya-raman.pdf &middot; reviewed 2 days ago
              </p>
              <p className="lp-mono text-[11px] leading-4 text-[var(--lp-ink-3)]">92 / 100</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
