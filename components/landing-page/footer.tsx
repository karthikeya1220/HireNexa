import Link from "next/link"

const columns = [
  {
    title: "Product",
    links: [
      { label: "Parsing and scoring", href: "#features" },
      { label: "Pipeline", href: "#pipeline" },
      { label: "Insights", href: "#insights" },
      { label: "Vendors and access", href: "#workflow" },
    ],
  },
  {
    title: "Use it",
    links: [
      { label: "Upload a resume", href: "/upload-resume" },
      { label: "Open roles", href: "/job" },
      { label: "Pricing", href: "#pricing" },
      { label: "Sign in", href: "/login" },
    ],
  },
  {
    title: "Legal & Trust",
    links: [
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms of Service", href: "/terms" },
      { label: "Help & Support", href: "/help" },
    ],
  },
]

export function Footer() {
  return (
    <footer className="border-t border-[color:var(--lp-line)] bg-[var(--lp-canvas)]">
      <div className="mx-auto max-w-[1240px] px-6 py-12 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.2fr)_repeat(3,minmax(0,0.6fr))]">
          <div>
            <div className="flex items-center gap-2.5">
              <svg
                width="20"
                height="20"
                viewBox="0 0 22 22"
                fill="none"
                aria-hidden="true"
                className="text-[var(--lp-ink)]"
              >
                <path d="M4 2.5h11.5L19 6v13.5H4V2.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                <path d="M15 2.5V6h4" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                <path d="M7.5 10.5h8M7.5 14h8M7.5 7h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              <span className="text-[15px] font-medium tracking-[-0.01em]">HireNexa</span>
            </div>
            <p className="mt-4 max-w-[22rem] text-[13px] leading-[1.6] text-[var(--lp-ink-3)]">
              Applicant tracking for teams that read every resume: parsed, scored against the posting, and kept in one
              pipeline.
            </p>
          </div>

          {columns.map((column) => (
            <div key={column.title}>
              <h3 className="text-[13px] font-medium leading-5">{column.title}</h3>
              <ul className="mt-3 space-y-2">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-[13px] leading-5 text-[var(--lp-ink-2)] transition-colors duration-150 hover:text-[var(--lp-ink)]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col justify-between gap-2 border-t border-[color:var(--lp-line)] pt-6 sm:flex-row">
          <p className="lp-mono text-[11px] leading-4 text-[var(--lp-ink-3)]">© 2026 HireNexa</p>
          <p className="lp-mono text-[11px] leading-4 text-[var(--lp-ink-3)]">
            Resumes parsed on upload &middot; magic-link sign-in
          </p>
        </div>
      </div>
    </footer>
  )
}
