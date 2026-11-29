import { FileCheck2 } from "lucide-react"

const parsedFields = [
  { label: "Current role", value: "Backend engineer" },
  { label: "Experience", value: "7 years" },
  { label: "Skills", value: "Go, Kubernetes, Postgres, Terraform" },
  { label: "Education", value: "B.Tech, NIT Trichy" },
]

const scoreRows = [
  { name: "Problem solving", a: 4, b: 5 },
  { name: "Technical depth", a: 3, b: 4 },
  { name: "Communication", a: 4, b: 4 },
]

const stages = [
  { name: "Applied", count: 85, width: 34 },
  { name: "Screening", count: 60, width: 24 },
  { name: "Interview", count: 40, width: 16 },
  { name: "Offer", count: 15, width: 9 },
  { name: "Hired", count: 5, width: 5 },
]

const vendors = [
  { name: "Northgate Search", submitted: 12, interviewing: 3 },
  { name: "Kestrel Talent", submitted: 8, interviewing: 1 },
  { name: "Direct applications", submitted: 31, interviewing: 6 },
]

export function FeatureSection() {
  return (
    <section id="features" className="border-t border-[color:var(--lp-line)]">
      <div className="mx-auto max-w-[1240px] px-6 py-20 lg:px-8 lg:py-24">
        <div className="max-w-[46rem]">
          <p className="lp-mono text-[12px] leading-5 text-[var(--lp-ink-3)]">Product</p>
          <h2 className="lp-serif mt-4 text-[34px] leading-[1.08] tracking-[-0.02em] sm:text-[42px]">
            The pile is smaller before you open a resume.
          </h2>
          <p className="mt-5 max-w-[38rem] text-[16px] leading-[1.65] text-[var(--lp-ink-2)]">
            Four things happen between an upload and a shortlist. None of them need a spreadsheet.
          </p>
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-12">
          {/* Parsing */}
          <article className="lp-card p-6 lg:col-span-7">
            <div className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] sm:items-start">
              <div>
                <h3 className="text-[19px] font-medium leading-6 tracking-[-0.01em]">Parses the file, not the keyword</h3>
                <p className="mt-3 text-[14px] leading-[1.65] text-[var(--lp-ink-2)]">
                  A PDF or DOCX goes in and the profile comes out: contact details, employers, dates, skills, education.
                  The same file uploaded twice is caught by its hash, not by name.
                </p>
              </div>

              <div className="rounded-xl border border-[color:var(--lp-line)] bg-[var(--lp-raised)] p-4">
                <p className="lp-mono text-[11px] text-[var(--lp-ink-3)]">Extracted</p>
                <dl className="mt-3 space-y-2.5">
                  {parsedFields.map((field) => (
                    <div key={field.label}>
                      <dt className="text-[11px] leading-4 text-[var(--lp-ink-3)]">{field.label}</dt>
                      <dd className="text-[12px] leading-[1.4] text-[var(--lp-ink)]">{field.value}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-3 flex items-center gap-1.5 border-t border-[color:var(--lp-line)] pt-3">
                  <FileCheck2 size={16} strokeWidth={1.5} className="text-[var(--lp-positive)]" />
                  <span className="lp-mono text-[11px] text-[var(--lp-ink-3)]">hash 9f2c&hellip; &middot; no duplicate</span>
                </div>
              </div>
            </div>
          </article>

          {/* Interview scorecards */}
          <article className="lp-card p-6 lg:col-span-5">
            <h3 className="text-[19px] font-medium leading-6 tracking-[-0.01em]">Panel scorecards, one debrief</h3>
            <p className="mt-3 text-[14px] leading-[1.65] text-[var(--lp-ink-2)]">
              Interviewers rate the same four criteria out of five. When the last scorecard lands, the debrief pulls the
              ratings together, names where the panel disagreed and keeps every note with the candidate.
            </p>

            <div className="mt-5 rounded-xl border border-[color:var(--lp-line)] bg-[var(--lp-raised)] px-4 py-3">
              <div className="flex items-center justify-between gap-3 pb-2">
                <span className="text-[11px] text-[var(--lp-ink-3)]">Criterion</span>
                <span className="lp-mono text-[11px] text-[var(--lp-ink-3)]">Dana / Marcus</span>
              </div>
              <ul>
                {scoreRows.map((row) => (
                  <li
                    key={row.name}
                    className="flex items-center justify-between gap-3 border-t border-[color:var(--lp-line)] py-2"
                  >
                    <span className="text-[12px] leading-5 text-[var(--lp-ink-2)]">{row.name}</span>
                    <span className="lp-mono text-[12px] text-[var(--lp-ink)]">
                      {row.a} / {row.b}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-1 flex items-center justify-between border-t border-[color:var(--lp-line)] pt-3">
                <span className="text-[12px] text-[var(--lp-ink-2)]">Panel alignment</span>
                <span className="lp-mono text-[13px] text-[var(--lp-ink)]">
                  82<span className="text-[var(--lp-ink-3)]">% &middot; one divergence</span>
                </span>
              </div>
            </div>
          </article>

          {/* Pipeline */}
          <article className="lp-card p-6 lg:col-span-5">
            <h3 className="text-[19px] font-medium leading-6 tracking-[-0.01em]">One pipeline, five stages</h3>
            <p className="mt-3 text-[14px] leading-[1.65] text-[var(--lp-ink-2)]">
              Move a candidate on the board, or several at once. Each change lands in the activity trail with a name,
              a time and the stage it came from.
            </p>

            <div className="mt-6">
              <div className="flex h-2 gap-[3px] overflow-hidden rounded-full" role="img" aria-label="Pipeline from applied to hired">
                {stages.map((stage) => (
                  <span
                    key={stage.name}
                    style={{ width: `${stage.width}%` }}
                    className={
                      stage.name === "Hired" ? "bg-[var(--lp-accent)]" : "bg-[var(--lp-line-strong)]"
                    }
                  />
                ))}
              </div>
              <div className="mt-3 grid grid-cols-5 gap-1">
                {stages.map((stage) => (
                  <div key={stage.name}>
                    <p className="lp-mono text-[12px] leading-4 text-[var(--lp-ink)]">{stage.count}</p>
                    <p className="text-[11px] leading-4 text-[var(--lp-ink-3)]">{stage.name}</p>
                  </div>
                ))}
              </div>
            </div>

            <p className="mt-4 border-t border-[color:var(--lp-line)] pt-3 text-[12px] leading-5 text-[var(--lp-ink-3)]">
              Moved to interview &middot; Dana Whitfield &middot; 14:06
            </p>
          </article>

          {/* Vendors */}
          <article className="lp-card p-6 lg:col-span-7">
            <div className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] sm:items-start">
              <div>
                <h3 className="text-[19px] font-medium leading-6 tracking-[-0.01em]">Vendors sit next to direct applicants</h3>
                <p className="mt-3 text-[14px] leading-[1.65] text-[var(--lp-ink-2)]">
                  Agency submissions are counted per vendor, so you can see who is actually filling roles. Finalists who
                  were close but not hired stay in the talent pool with their score attached.
                </p>

              </div>

              <div className="overflow-hidden rounded-xl border border-[color:var(--lp-line)]">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-[var(--lp-raised)]">
                      <th className="px-3 py-2 text-[11px] font-normal text-[var(--lp-ink-3)]">
                        Source
                      </th>
                      <th className="px-3 py-2 text-right text-[11px] font-normal text-[var(--lp-ink-3)]">
                        Submitted
                      </th>
                      <th className="px-3 py-2 text-right text-[11px] font-normal text-[var(--lp-ink-3)]">
                        Interviewing
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {vendors.map((vendor) => (
                      <tr key={vendor.name} className="border-t border-[color:var(--lp-line)]">
                        <td className="px-3 py-2.5 text-[12px] leading-4 text-[var(--lp-ink-2)]">{vendor.name}</td>
                        <td className="lp-mono px-3 py-2.5 text-right text-[12px] text-[var(--lp-ink)]">
                          {vendor.submitted}
                        </td>
                        <td className="lp-mono px-3 py-2.5 text-right text-[12px] text-[var(--lp-ink)]">
                          {vendor.interviewing}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[color:var(--lp-line)] pt-3">
              <p className="lp-mono text-[11px] leading-4 text-[var(--lp-ink-3)]">Pool: 46 past finalists</p>
              <p className="text-[12px] leading-4 text-[var(--lp-ink-3)]">Portal submissions land unread, with the vendor attached</p>
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}
