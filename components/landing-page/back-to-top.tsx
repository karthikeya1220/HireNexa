"use client"

import { useEffect, useState } from "react"
import { ArrowUp } from "lucide-react"

export function BackToTop() {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => setIsVisible(window.scrollY > 800)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  if (!isVisible) return null

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Back to top"
      className="fixed bottom-6 right-6 z-40 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[color:var(--lp-line-strong)] bg-[var(--lp-surface)] text-[var(--lp-ink-2)] shadow-[0_4px_16px_-12px_rgba(31,27,22,0.5)] transition-colors duration-150 hover:bg-[var(--lp-raised)] hover:text-[var(--lp-ink)]"
    >
      <ArrowUp size={16} strokeWidth={1.5} />
    </button>
  )
}
