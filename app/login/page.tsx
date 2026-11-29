"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { ArrowRight, Mail, Shield, Sun, Moon, ArrowLeft } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/context/auth-context"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"

export default function LoginPage() {
  const { user } = useAuth()
  const [email, setEmail] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const { toast } = useToast()
  const router = useRouter()
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  // Ensure theme toggle only renders client-side
  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (user) {
      router.push("/upload-resume")
    }
  }, [user, router])

  // When the magic link brings the user back to /login, the URL fragment
  // carries the auth response: the supabase client parses it
  // (detectSessionInUrl) and onAuthStateChange in AuthProvider signs us in,
  // which trips the redirect above. While the fragment is present we show the
  // "signing you in" state instead of the form.
  const hasAuthResponse =
    mounted && typeof window !== "undefined" && window.location.hash.includes("access_token")

  useEffect(() => {
    if (!mounted) return
    const hash = new URLSearchParams(window.location.hash.slice(1))
    const errorDescription = hash.get("error_description")
    if (errorDescription) {
      toast({
        title: "Sign-in failed",
        description: errorDescription,
        variant: "destructive",
      })
      window.history.replaceState(null, "", window.location.pathname)
    }
  }, [mounted, toast])

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/login`,
        },
      })

      if (error) throw error

      setSubmitted(true)
      toast({
        title: "Check your email",
        description: "We've sent you a magic link to sign in.",
      })
    } catch (error: unknown) {
      toast({
        title: "Error",
        description: (error as Error).message || "Something went wrong. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  // If the magic-link response is being processed, show loading state
  if (hasAuthResponse) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-border border-t-foreground" />
          <p className="mt-5 text-sm text-muted-foreground">Signing you in</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="flex items-center justify-between px-6 py-4">
        <Link
          href="/"
          className="flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft size={15} strokeWidth={1.5} />
          Back to home
        </Link>

        {mounted && (
          <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? <Sun size={16} strokeWidth={1.5} /> : <Moon size={16} strokeWidth={1.5} />}
          </button>
        )}
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8">
            <Link href="/" className="flex items-baseline gap-2">
              <span className="text-[17px] font-medium tracking-[-0.01em]">HireNexa</span>
              <span className="figure text-[10px] text-muted-foreground">ATS</span>
            </Link>
          </div>

          {!submitted ? (
            <div className="rounded-xl border border-border bg-card p-6">
              <h1 className="lp-serif text-2xl">Sign in</h1>
              <p className="mt-1 text-sm text-muted-foreground">We send a one-time link to your work email</p>

              <form onSubmit={handleSignIn} className="mt-6 space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="email" className="block text-[13px] font-medium">
                    Email
                  </label>
                  <div className="relative">
                    <Mail
                      size={15}
                      strokeWidth={1.5}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                    />
                    <input
                      type="email"
                      id="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="h-10 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                      placeholder="you@company.com"
                      required
                    />
                  </div>
                </div>

                <Button type="submit" disabled={isLoading} className="w-full">
                  {isLoading ? (
                    "Sending link"
                  ) : (
                    <>
                      Send magic link
                      <ArrowRight size={15} strokeWidth={1.5} className="ml-2" />
                    </>
                  )}
                </Button>
              </form>

              <div className="mt-5 flex items-center gap-2 border-t border-border pt-4 text-xs text-muted-foreground">
                <Shield size={14} strokeWidth={1.5} />
                Passwordless sign in
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-border bg-card p-6">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <Mail size={18} strokeWidth={1.5} />
              </div>
              <h1 className="lp-serif text-2xl">Check your email</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                We sent a sign-in link to <span className="text-foreground">{email}</span>
              </p>

              <button
                onClick={() => setSubmitted(false)}
                className="mt-5 inline-flex items-center gap-2 text-[13px] text-muted-foreground transition-colors hover:text-foreground"
              >
                <ArrowLeft size={14} strokeWidth={1.5} />
                Use a different email
              </button>

              <p className="mt-4 text-xs text-muted-foreground">The link expires in 15 minutes</p>
            </div>
          )}

          <p className="mt-6 text-xs text-muted-foreground">Accounts are provisioned by an administrator</p>
        </div>
      </main>
    </div>
  )
}
