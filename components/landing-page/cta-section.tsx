import Link from "next/link"
import { ArrowRight } from "lucide-react"

export function CTASection() {
  return (
    <section id="contact" className="border-t border-[color:var(--lp-line)]">
      <div className="mx-auto max-w-[1240px] px-6 py-20 lg:px-8 lg:py-24">
        <div className="lp-card px-6 py-10 sm:px-10 lg:px-12 lg:py-12">
          <div className="grid items-end gap-8 lg:grid-cols-[minmax(0,1fr)_auto]">
            <div className="max-w-[36rem]">
              <h2 className="lp-serif text-[34px] leading-[1.08] tracking-[-0.02em] sm:text-[40px]">
                Start with one resume.
              </h2>
              <p className="mt-4 text-[16px] leading-[1.65] text-[var(--lp-ink-2)]">
                Upload a file and read the scorecard on your own candidate. If the number does not hold up, you have
                spent five minutes, not a quarter.
              </p>
              <p className="mt-6 text-[13px] leading-5 text-[var(--lp-ink-3)]">
                Rolling this out to a team?{" "}
                <Link
                  href="/help"
                  className="text-[var(--lp-ink-2)] underline decoration-[var(--lp-line-strong)] underline-offset-4 transition-colors duration-150 hover:text-[var(--lp-ink)]"
                >
                  The help page covers roles, magic links and vendor access
                </Link>
                .
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col lg:items-stretch">
              <Link href="/upload-resume" className="lp-btn">
                Upload a resume
                <ArrowRight size={16} strokeWidth={1.5} />
              </Link>
              <Link href="/login" className="lp-btn lp-btn-quiet">
                Sign in
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
