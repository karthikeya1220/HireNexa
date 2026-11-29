import type { Metadata } from 'next'
import { IBM_Plex_Mono, Instrument_Sans, Instrument_Serif } from "next/font/google"
import "./globals.css";
import { AuthProvider } from "@/context/auth-context"
import { ThemeProvider } from "@/components/providers/theme-provider"
import { Toaster } from "sonner"

const sans = Instrument_Sans({ subsets: ["latin"], variable: "--font-instrument-sans", display: "swap" })
const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-instrument-serif",
  display: "swap",
})
const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
  display: "swap",
})

export const metadata: Metadata = {
  title: {
    default: "HireNexa",
    template: "%s · HireNexa",
  },
  description: "Applicant tracking for teams that read every resume: parsed, scored against the role, and kept in one pipeline.",
  applicationName: "HireNexa",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${sans.variable} ${serif.variable} ${mono.variable}`}
    >
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <AuthProvider>
            {children}
            <Toaster />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
