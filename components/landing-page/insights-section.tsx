"use client"

import { useEffect, useState } from "react"
import { useTheme } from "next-themes"
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

const monthly = [
  { month: "Feb", applications: 98, interviews: 51 },
  { month: "Mar", applications: 132, interviews: 68 },
  { month: "Apr", applications: 156, interviews: 82 },
  { month: "May", applications: 143, interviews: 75 },
  { month: "Jun", applications: 128, interviews: 64 },
  { month: "Jul", applications: 115, interviews: 58 },
  { month: "Aug", applications: 96, interviews: 47 },
]

const stats = [
  { label: "Applications", value: "868", change: "+9% vs the seven months before" },
  { label: "Interviews", value: "445", change: "+4% vs the seven months before" },
  { label: "Offers", value: "122", change: "18 fewer than the seven months before" },
  { label: "Median time to hire", value: "16", unit: "days", change: "3 fewer than the seven months before" },
]

const conversions = [
  { label: "Applied to screening", value: 71 },
  { label: "Screening to interview", value: 67 },
  { label: "Interview to offer", value: 38 },
  { label: "Offer to hire", value: 33 },
]

export function InsightsSection() {
  const { resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const isDark = mounted && resolvedTheme === "dark"
  const accent = isDark ? "#e2603f" : "#b4371f"
  const neutral = isDark ? "#6b645b" : "#a9a196"
  const grid = isDark ? "rgba(239,233,222,0.08)" : "rgba(31,27,22,0.08)"
  const tick = isDark ? "#8a847a" : "#7b7266"
  const tooltipBg = isDark ? "#1c1a18" : "#fdfbf7"
  const tooltipBorder = isDark ? "rgba(239,233,222,0.12)" : "rgba(31,27,22,0.1)"

  return (
    <section id="insights" className="border-t border-[color:var(--lp-line)]">
      <div className="mx-auto max-w-[1240px] px-6 py-20 lg:px-8 lg:py-24">
        <div className="max-w-[42rem]">
          <p className="lp-mono text-[12px] leading-5 text-[var(--lp-ink-3)]">Insights</p>
          <h2 className="lp-serif mt-4 text-[34px] leading-[1.08] tracking-[-0.02em] sm:text-[42px]">
            Where the time actually goes.
          </h2>
          <p className="mt-5 text-[16px] leading-[1.65] text-[var(--lp-ink-2)]">
            Applications, interviews and conversions per role, per month. The same numbers your team already generates,
            without a report to assemble.
          </p>
        </div>

        <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-8 border-y border-[color:var(--lp-line)] py-6 lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label}>
              <dt className="text-[12px] leading-4 text-[var(--lp-ink-3)]">{stat.label}</dt>
              <dd className="lp-mono mt-2 text-[28px] leading-8 text-[var(--lp-ink)]">
                {stat.value}
                {stat.unit ? <span className="ml-1.5 text-[13px] text-[var(--lp-ink-3)]">{stat.unit}</span> : null}
              </dd>
              <dd className="mt-1 text-[11px] leading-4 text-[var(--lp-ink-3)]">{stat.change}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-10 grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="lp-card p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <div>
                <h3 className="text-[15px] font-medium leading-5">Applications and interviews</h3>
                <p className="lp-mono mt-1 text-[11px] leading-4 text-[var(--lp-ink-3)]">Feb – Aug 2026</p>
              </div>
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1.5 text-[11px] leading-4 text-[var(--lp-ink-2)]">
                  <span className="h-[2px] w-4 rounded-full" style={{ backgroundColor: accent }} />
                  Applications
                </span>
                <span className="flex items-center gap-1.5 text-[11px] leading-4 text-[var(--lp-ink-2)]">
                  <span className="h-[2px] w-4 rounded-full" style={{ backgroundColor: neutral }} />
                  Interviews
                </span>
              </div>
            </div>

            <div className="mt-4 h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={monthly} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid stroke={grid} vertical={false} />
                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: tick, fontSize: 11, fontFamily: "var(--font-plex-mono)" }}
                    dy={6}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: tick, fontSize: 11, fontFamily: "var(--font-plex-mono)" }}
                    width={48}
                  />
                  <Tooltip
                    cursor={{ stroke: grid, strokeWidth: 1 }}
                    contentStyle={{
                      backgroundColor: tooltipBg,
                      border: `1px solid ${tooltipBorder}`,
                      borderRadius: "10px",
                      padding: "8px 10px",
                      fontSize: "12px",
                      boxShadow: "none",
                    }}
                    labelStyle={{ color: tick, fontSize: "11px", marginBottom: "2px" }}
                    itemStyle={{ color: isDark ? "#efe9de" : "#1f1b16", fontSize: "12px" }}
                  />
                  <Area
                    type="monotone"
                    dataKey="applications"
                    name="Applications"
                    stroke={accent}
                    strokeWidth={2}
                    fill={accent}
                    fillOpacity={isDark ? 0.08 : 0.05}
                    activeDot={{ r: 3, strokeWidth: 0 }}
                    dot={false}
                    isAnimationActive={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="interviews"
                    name="Interviews"
                    stroke={neutral}
                    strokeWidth={1.5}
                    dot={false}
                    isAnimationActive={false}
                    activeDot={{ r: 3, strokeWidth: 0 }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lp-card p-6">
            <h3 className="text-[15px] font-medium leading-5">Stage conversion</h3>
            <p className="lp-mono mt-1 text-[11px] leading-4 text-[var(--lp-ink-3)]">Last 90 days</p>

            <ul className="mt-5 space-y-4">
              {conversions.map((row) => (
                <li key={row.label}>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-[12px] leading-4 text-[var(--lp-ink-2)]">{row.label}</span>
                    <span className="lp-mono text-[12px] leading-4 text-[var(--lp-ink)]">{row.value}%</span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--lp-raised)]">
                    <div
                      className="h-full rounded-full bg-[var(--lp-line-strong)]"
                      style={{ width: `${row.value}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>

            <p className="mt-6 border-t border-[color:var(--lp-line)] pt-4 text-[12px] leading-5 text-[var(--lp-ink-3)]">
              Offer to hire is the tightest step. Open a role to see which candidates stall before it and for how long.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
