"use client"

import Link from "next/link"
import { ArrowLeft } from "lucide-react"

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center">
        <h1 className="lp-serif mb-3 text-4xl">404</h1>
        <p className="mb-8 text-sm text-muted-foreground">
          This page does not exist
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft size={15} strokeWidth={1.5} />
          <span>Back to home</span>
        </Link>
      </div>
    </div>
  )
}