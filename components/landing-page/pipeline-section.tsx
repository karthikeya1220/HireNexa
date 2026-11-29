const stages = [
  { name: "Applied", count: 85 },
  { name: "Screening", count: 60 },
  { name: "Interview", count: 40, current: true },
  { name: "Offer", count: 15 },
  { name: "Hired", count: 5 },
]

const candidates = [
  { name: "Priya Raman", role: "Senior backend engineer", stage: "Interview", days: 3, source: "Direct" },
  { name: "Marcus Bell", role: "Senior backend engineer", stage: "Interview", days: 6, source: "Northgate" },
  { name: "Aiko Tanaka", role: "Staff platform engineer", stage: "Screening", days: 1, source: "Direct" },
  { name: "Tomas Rivera", role: "Staff platform engineer", stage: "Offer", days: 4, source: "Kestrel" },
  { name: "Nadia Haddad", role: "Senior backend engineer", stage: "Screening", days: 2, source: "Direct" },
  { name: "Owen Fischer", role: "Staff platform engineer", stage: "Applied", days: 1, source: "Northgate" },
]

export function PipelineSection() {
  return (
    <section id="pipeline">
      <div className="mx-auto max-w-[1240px] px-6 py-20 lg:px-8 lg:py-24">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-[38rem]">
            <p className="lp-mono text-[12px] leading-5 text-[var(--lp-ink-3)]">Pipeline</p>
            <h2 className="lp-serif mt-4 text-[34px] leading-[1.08] tracking-[-0.02em] sm:text-[42px]">
              Move the card. The trail writes itself.
            </h2>
            <p className="mt-5 text-[16px] leading-[1.65] text-[var(--lp-ink-2)]">
              Drag one candidate or twelve between stages, and every move is recorded with who made it and when. Open a
              profile and the whole history is there, from the upload to the offer.
            </p>
          </div>
          <p className="lp-mono shrink-0 text-[12px] leading-5 text-[var(--lp-ink-3)]">
            Senior backend engineer &middot; 24 active
          </p>
        </div>

        <div className="mt-10 rounded-2xl border border-[color:var(--lp-line)] bg-[var(--lp-surface)]">
          <ol className="grid grid-cols-2 divide-[color:var(--lp-line)] sm:grid-cols-3 lg:grid-cols-5 lg:divide-x">
            {stages.map((stage) => (
              <li key={stage.name} className="border-b border-[color:var(--lp-line)] px-5 py-4 lg:border-b-0">
                <p
                  className={
                    stage.current
                      ? "lp-mono text-[24px] leading-7 text-[var(--lp-accent)]"
                      : "lp-mono text-[24px] leading-7 text-[var(--lp-ink)]"
                  }
                >
                  {stage.count}
                </p>
                <p className="mt-1 text-[13px] leading-5 text-[var(--lp-ink-2)]">{stage.name}</p>
              </li>
            ))}
          </ol>

          <div className="overflow-x-auto border-t border-[color:var(--lp-line)]">
            <table className="w-full min-w-[640px] text-left">
              <thead>
                <tr>
                  <th className="px-5 py-3 text-[11px] font-normal text-[var(--lp-ink-3)]">Candidate</th>
                  <th className="px-5 py-3 text-[11px] font-normal text-[var(--lp-ink-3)]">Role</th>
                  <th className="px-5 py-3 text-[11px] font-normal text-[var(--lp-ink-3)]">Stage</th>
                  <th className="px-5 py-3 text-right text-[11px] font-normal text-[var(--lp-ink-3)]">Days in stage</th>
                  <th className="px-5 py-3 text-right text-[11px] font-normal text-[var(--lp-ink-3)]">Source</th>
                </tr>
              </thead>
              <tbody>
                {candidates.map((candidate) => (
                  <tr
                    key={candidate.name}
                    className="border-t border-[color:var(--lp-line)] transition-colors duration-150 hover:bg-[var(--lp-raised)]"
                  >
                    <td className="px-5 py-3 text-[13px] leading-5">{candidate.name}</td>
                    <td className="px-5 py-3 text-[13px] leading-5 text-[var(--lp-ink-2)]">{candidate.role}</td>
                    <td className="px-5 py-3 text-[13px] leading-5 text-[var(--lp-ink-2)]">{candidate.stage}</td>
                    <td className="lp-mono px-5 py-3 text-right text-[12px] text-[var(--lp-ink-2)]">{candidate.days}</td>
                    <td className="lp-mono px-5 py-3 text-right text-[12px] text-[var(--lp-ink-3)]">{candidate.source}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[color:var(--lp-line)] px-5 py-3">
            <p className="lp-mono text-[11px] leading-4 text-[var(--lp-ink-3)]">
              Last move: Marcus Bell &rarr; Interview &middot; Dana Whitfield &middot; 14:06
            </p>
            <p className="text-[12px] leading-4 text-[var(--lp-ink-3)]">Every stage is configurable per job</p>
          </div>
        </div>
      </div>
    </section>
  )
}
