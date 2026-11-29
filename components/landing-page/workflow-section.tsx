const vendorRows = [
  { name: "Northgate Search", submitted: 12, interviewed: 3, hired: 1, match: 88 },
  { name: "Kestrel Talent", submitted: 8, interviewed: 1, hired: 0, match: 81 },
  { name: "Bright Lane Partners", submitted: 5, interviewed: 0, hired: 0, match: 74 },
]

const roles = [
  { name: "Admin", access: "Everything, including users, vendors and job settings" },
  { name: "Recruiter", access: "Jobs, candidates, stages and vendor submissions" },
  { name: "Hiring manager", access: "Their own roles, scorecards and the debrief" },
  { name: "Viewer", access: "Read-only access to the pipeline and profiles" },
]

export function WorkflowSection() {
  return (
    <section id="workflow" className="border-t border-[color:var(--lp-line)] bg-[var(--lp-surface)]">
      <div className="mx-auto max-w-[1240px] px-6 py-20 lg:px-8 lg:py-24">
        <div className="max-w-[40rem]">
          <p className="lp-mono text-[12px] leading-5 text-[var(--lp-ink-3)]">Vendors and access</p>
          <h2 className="lp-serif mt-4 text-[34px] leading-[1.08] tracking-[-0.02em] sm:text-[42px]">
            Agencies, portals, and the right people in the room.
          </h2>
          <p className="mt-5 text-[16px] leading-[1.65] text-[var(--lp-ink-2)]">
            Agencies submit through their own portal and their candidates land in the same pipeline as everyone else,
            labelled by source. Access follows the role someone plays, not the folder they were added to.
          </p>
        </div>

        <div className="mt-10 grid items-start gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
          <div className="lp-card overflow-hidden">
            <div className="flex items-center justify-between gap-4 px-5 py-4">
              <h3 className="text-[15px] font-medium leading-5">Vendor submissions</h3>
              <p className="lp-mono text-[11px] leading-4 text-[var(--lp-ink-3)]">All roles &middot; this quarter</p>
            </div>

            <div className="overflow-x-auto border-t border-[color:var(--lp-line)]">
              <table className="w-full min-w-[520px] text-left">
                <thead>
                  <tr>
                    <th className="px-5 py-2.5 text-[11px] font-normal text-[var(--lp-ink-3)]">Agency</th>
                    <th className="px-5 py-2.5 text-right text-[11px] font-normal text-[var(--lp-ink-3)]">Submitted</th>
                    <th className="px-5 py-2.5 text-right text-[11px] font-normal text-[var(--lp-ink-3)]">Interviewed</th>
                    <th className="px-5 py-2.5 text-right text-[11px] font-normal text-[var(--lp-ink-3)]">Hired</th>
                    <th className="px-5 py-2.5 text-right text-[11px] font-normal text-[var(--lp-ink-3)]">Avg match</th>
                  </tr>
                </thead>
                <tbody>
                  {vendorRows.map((vendor) => (
                    <tr key={vendor.name} className="border-t border-[color:var(--lp-line)]">
                      <td className="px-5 py-3 text-[13px] leading-5">{vendor.name}</td>
                      <td className="lp-mono px-5 py-3 text-right text-[12px] text-[var(--lp-ink)]">
                        {vendor.submitted}
                      </td>
                      <td className="lp-mono px-5 py-3 text-right text-[12px] text-[var(--lp-ink-2)]">
                        {vendor.interviewed}
                      </td>
                      <td className="lp-mono px-5 py-3 text-right text-[12px] text-[var(--lp-ink-2)]">
                        {vendor.hired}
                      </td>
                      <td className="lp-mono px-5 py-3 text-right text-[12px] text-[var(--lp-ink-2)]">
                        {vendor.match}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="border-t border-[color:var(--lp-line)] px-5 py-3 text-[12px] leading-5 text-[var(--lp-ink-3)]">
              A vendor only sees their own submissions, their own candidates and their own notes.
            </p>
          </div>

          <div className="lp-card p-6">
            <h3 className="text-[15px] font-medium leading-5">Who can do what</h3>
            <ul className="mt-2">
              {roles.map((role) => (
                <li key={role.name} className="border-t border-[color:var(--lp-line)] py-3 first:border-t-0">
                  <p className="text-[13px] leading-5">{role.name}</p>
                  <p className="mt-0.5 text-[12px] leading-[1.5] text-[var(--lp-ink-3)]">{role.access}</p>
                </li>
              ))}
            </ul>
            <p className="lp-mono border-t border-[color:var(--lp-line)] pt-4 text-[11px] leading-4 text-[var(--lp-ink-3)]">
              Magic-link sign-in &middot; no passwords stored
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
