"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { Menu, X } from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"
import { cn } from "@/lib/utils"

const navItems = [
  { name: "Product", href: "#features", id: "features" },
  { name: "Scoring", href: "#scoring", id: "scoring" },
  { name: "Pipeline", href: "#pipeline", id: "pipeline" },
  { name: "Insights", href: "#insights", id: "insights" },
  { name: "Workflow", href: "#workflow", id: "workflow" },
]

function Wordmark() {
  return (
    <Link href="#home" className="flex items-center gap-2.5">
      <svg
        width="22"
        height="22"
        viewBox="0 0 22 22"
        fill="none"
        aria-hidden="true"
        className="text-[var(--lp-ink)]"
      >
        <path
          d="M4 2.5h11.5L19 6v13.5H4V2.5Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path d="M15 2.5V6h4" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M7.5 10.5h8M7.5 14h8M7.5 7h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      <span className="text-[17px] font-medium tracking-[-0.01em]">HireNexa</span>
    </Link>
  )
}

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState("")

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 8)

      const sections = Array.from(document.querySelectorAll<HTMLElement>("section[id]"))
      let current = ""
      for (const section of sections) {
        if (window.scrollY >= section.offsetTop - 120) {
          current = section.id
        }
      }
      setActiveSection(current)
    }

    handleScroll()
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-colors duration-200",
        isScrolled || isMobileMenuOpen
          ? "border-b border-[color:var(--lp-line)] bg-[var(--lp-canvas)]"
          : "border-b border-transparent",
      )}
    >
      <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between px-6 lg:px-8">
        <Wordmark />

        <nav className="hidden items-center gap-7 md:flex" aria-label="Sections">
          {navItems.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "text-[14px] transition-colors duration-150",
                activeSection === item.id
                  ? "text-[var(--lp-ink)]"
                  : "text-[var(--lp-ink-2)] hover:text-[var(--lp-ink)]",
              )}
            >
              {item.name}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-4 md:flex">
          <ThemeToggle />
          <Link
            href="/login"
            className="text-[14px] text-[var(--lp-ink-2)] transition-colors duration-150 hover:text-[var(--lp-ink)]"
          >
            Sign in
          </Link>
          <Link href="/upload-resume" className="lp-btn lp-btn-sm">
            Upload a resume
          </Link>
        </div>

        <div className="flex items-center gap-3 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((open) => !open)}
            aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMobileMenuOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[var(--lp-ink)]"
          >
            {isMobileMenuOpen ? <X size={18} strokeWidth={1.5} /> : <Menu size={18} strokeWidth={1.5} />}
          </button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div className="border-t border-[color:var(--lp-line)] bg-[var(--lp-canvas)] px-6 pb-6 pt-2 md:hidden">
          <nav className="flex flex-col" aria-label="Sections">
            {navItems.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className="border-b border-[color:var(--lp-line)] py-3 text-[15px] text-[var(--lp-ink-2)] transition-colors duration-150 hover:text-[var(--lp-ink)]"
              >
                {item.name}
              </Link>
            ))}
            <Link
              href="/login"
              onClick={() => setIsMobileMenuOpen(false)}
              className="py-3 text-[15px] text-[var(--lp-ink-2)]"
            >
              Sign in
            </Link>
          </nav>
          <Link href="/upload-resume" className="lp-btn mt-4 w-full" onClick={() => setIsMobileMenuOpen(false)}>
            Upload a resume
          </Link>
        </div>
      )}
    </header>
  )
}
