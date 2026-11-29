export function Stamp({ score, label = "Match" }: { score: number; label?: string }) {
  return (
    <span className="lp-stamp" aria-label={`${label} ${score} out of 100`}>
      {label} {score}
    </span>
  )
}
