"use client"

import { useAuth } from "@/context/auth-context"
import { Shield, ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function AdminAccessPage() {
  const { isAdmin } = useAuth()

  

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-xl border border-border bg-card p-6">
        <Link href="/" className="mb-6 inline-flex items-center text-sm text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft size={15} strokeWidth={1.5} className="mr-2" />
          Back to home
        </Link>

        <div className="flex flex-col items-center text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <Shield size={20} strokeWidth={1.5} />
          </div>
          
          <h2 className="lp-serif mb-2 text-xl">Admin access</h2>
          {isAdmin ? (
            <p className="mb-6 text-sm font-medium text-[color:hsl(var(--positive))]">
              Your account already has admin privileges
            </p>
          ) : (
            <p className="mb-6 text-sm text-muted-foreground">
              You need admin privileges to access the admin dashboard. Ask a system administrator to grant access.
            </p>
          )}

          {isAdmin && (
            <Link
              href="/admin"
              className="mb-4 inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Open admin dashboard
            </Link>
          )}

          <div className="my-6 w-full border-t border-border" />

          <p className="text-sm text-muted-foreground">
            Admin access is limited to authorized personnel
          </p>
        </div>
      </div>
    </div>
  )
} 