import Link from "next/link"
import { ArrowRight, Check, Circle, FileText, KeyRound } from "lucide-react"
import { Stamp } from "@/components/landing-page/stamp"

const requirements = [
  { name: "Go services", evidence: "4 yrs at Zeta, 2 at Fintrail", verdict: "matched" },
  { name: "Kubernetes", evidence: "Three clusters, on-call owner", verdict: "matched" },
  { name: "Event-driven design", evidence: "Rebuilt the order pipeline", verdict: "matched" },
  { name: "Team leadership", evidence: "Led four engineers since 2022", verdict: "matched" },
  { name: "Kafka in production", evidence: "Mentioned once, no detail", verdict: "partial" },
]

export function HeroSection() {
  return (
    <section id="home" className="relative">
      <div className="mx-auto max-w-[1240px] px-6 pb-20 pt-28 lg:px-8 lg:pb-28 lg:pt-36">
        <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-16">
          <div>
            <p className="lp-mono text-[12px] leading-5 text-[var(--lp-ink-3)]">
              Applicant tracking for in-house teams
            </p>

            <h1 className="lp-serif mt-5 text-[42px] leading-[1.04] tracking-[-0.03em] sm:text-[54px] lg:text-[62px]">
              Every resume read
              <br />
              against the role.
            </h1>

            <p className="mt-6 max-w-[34rem] text-[17px] leading-[1.6] text-[var(--lp-ink-2)]">
              HireNexa pulls the facts out of each file, scores them against the job&rsquo;s requirements, and shows
              the line of resume behind every point. You decide who to call; the pile is already smaller.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/upload-resume" className="lp-btn">
                Upload a resume
                <ArrowRight size={16} strokeWidth={1.5} />
              </Link>
              <Link href="#scoring" className="lp-btn lp-btn-quiet">
                See how scoring works
              </Link>
            </div>

            <p className="mt-8 flex items-center gap-2 text-[13px] text-[var(--lp-ink-3)]">
              <KeyRound size={16} strokeWidth={1.5} className="shrink-0" />
              Sign in with a magic link. No password to remember.
            </p>
          </div>

          <div>
            <div className="lp-card overflow-hidden shadow-[0_18px_40px_-32px_rgba(31,27,22,0.35)] dark:shadow-none">
              <div className="flex items-start justify-between gap-4 px-5 py-4">
                <div>
                  <p className="text-[15px] font-medium leading-5">Senior backend engineer</p>
                  <p className="lp-mono mt-1 text-[11px] leading-4 text-[var(--lp-ink-3)]">
                    Remote &middot; 24 applicants &middot; posted 6 days ago
                  </p>
                </div>
                <Stamp score={92} />
              </div>

              <div className="lp-rule" />

              <div className="flex items-center gap-3 px-5 py-4">
                <span className="lp-mono flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[color:var(--lp-line)] bg-[var(--lp-raised)] text-[12px] text-[var(--lp-ink-2)]">
                  PR
                </span>
                <div className="min-w-0">
                  <p className="text-[14px] font-medium leading-5">Priya Raman</p>
                  <p className="lp-mono mt-0.5 truncate text-[11px] leading-4 text-[var(--lp-ink-3)]">
                    Backend engineer &middot; 7 years &middot; Bengaluru
                  </p>
                </div>
              </div>

              <div className="px-5 pb-1">
                <div className="flex items-baseline justify-between pb-2">
                  <p className="text-[12px] font-medium text-[var(--lp-ink-2)]">Requirements</p>
                  <p className="lp-mono text-[11px] text-[var(--lp-ink-3)]">5 of 6 matched</p>
                </div>

                <ul>
                  {requirements.map((requirement) => (
                    <li
                      key={requirement.name}
                      className="flex items-start gap-3 border-t border-[color:var(--lp-line)] py-3 first:border-t-0"
                    >
                      <span
                        className={
                          requirement.verdict === "partial"
                            ? "mt-0.5 shrink-0 text-[var(--lp-accent)]"
                            : "mt-0.5 shrink-0 text-[var(--lp-positive)]"
                        }
                      >
                        {requirement.verdict === "partial" ? (
                          <Circle size={16} strokeWidth={1.5} />
                        ) : (
                          <Check size={16} strokeWidth={1.5} />
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[13px] leading-5">{requirement.name}</span>
                        <span className="mt-0.5 block text-[12px] leading-4 text-[var(--lp-ink-3)]">
                          &ldquo;{requirement.evidence}&rdquo;
                        </span>
                      </span>
                      <span
                        className={
                          requirement.verdict === "partial"
                            ? "lp-mono shrink-0 pt-0.5 text-[11px] text-[var(--lp-accent)]"
                            : "lp-mono shrink-0 pt-0.5 text-[11px] text-[var(--lp-ink-3)]"
                        }
                      >
                        {requirement.verdict}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="lp-rule" />

              <div className="flex items-center justify-between gap-3 px-5 py-3">
                <p className="lp-mono flex items-center gap-1.5 text-[11px] text-[var(--lp-ink-3)]">
                  <FileText size={16} strokeWidth={1.5} />
                  priya-raman.pdf &middot; 2 pages
                </p>
                <p className="lp-mono text-[11px] text-[var(--lp-ink-3)]">no duplicate found</p>
              </div>
            </div>

            <p className="lp-mono mt-3 px-1 text-[11px] leading-4 text-[var(--lp-ink-3)]">
              Terraform was listed as preferred. No evidence in the file, so it did not raise the match.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
