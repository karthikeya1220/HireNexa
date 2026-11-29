export default function Loading() {
  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-[1200px] px-5 py-8 md:px-8">
        <div className="mb-8 space-y-2">
          <div className="h-8 w-56 rounded bg-muted" />
          <div className="h-4 w-80 rounded bg-muted" />
        </div>

        <div className="flex flex-col gap-6 md:flex-row">
          <div className="hidden flex-shrink-0 md:block md:w-64">
            <div className="rounded-xl border border-border bg-card">
              <div className="border-b border-border px-4 py-3">
                <div className="h-4 w-16 rounded bg-muted" />
              </div>
              <div className="space-y-4 p-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="space-y-2">
                    <div className="h-4 w-24 rounded bg-muted" />
                    <div className="h-3 w-full rounded bg-muted" />
                    <div className="h-3 w-4/5 rounded bg-muted" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="min-w-0 flex-1 space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="rounded-xl border border-border bg-card p-5">
                <div className="mb-4 h-5 w-1/3 rounded bg-muted" />
                <div className="mb-4 flex gap-3">
                  <div className="h-4 w-24 rounded bg-muted" />
                  <div className="h-4 w-28 rounded bg-muted" />
                </div>
                <div className="flex gap-2">
                  <div className="h-5 w-16 rounded-full bg-muted" />
                  <div className="h-5 w-16 rounded-full bg-muted" />
                  <div className="h-5 w-16 rounded-full bg-muted" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
