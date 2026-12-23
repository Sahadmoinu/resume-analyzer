import { useEffect, useId, useState } from 'react'

export default function ScoreRing({ score = 0, size = 176, strokeWidth = 13 }) {
  const gradId = useId().replace(/:/g, '')
  const clamped = Math.max(0, Math.min(100, Number(score) || 0))
  const [displayScore, setDisplayScore] = useState(0)
  const [animatedPct, setAnimatedPct] = useState(0)

  useEffect(() => {
    const start = performance.now()
    const duration = 1000
    let raf

    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplayScore(Math.round(eased * clamped))
      setAnimatedPct(eased * clamped)
      if (progress < 1) {
        raf = requestAnimationFrame(tick)
      }
    }

    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [clamped])

  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (animatedPct / 100) * circumference

  const palette =
    clamped >= 80
      ? {
          from: '#34d399',
          to: '#06b6d4',
          text: 'from-emerald-300 to-cyan-300',
          track: 'rgba(16, 185, 129, 0.14)',
          glow: 'rgba(16, 185, 129, 0.35)',
        }
      : clamped >= 65
        ? {
            from: '#22d3ee',
            to: '#60a5fa',
            text: 'from-cyan-300 to-sky-300',
            track: 'rgba(34, 211, 238, 0.14)',
            glow: 'rgba(34, 211, 238, 0.32)',
          }
        : clamped >= 45
          ? {
              from: '#fbbf24',
              to: '#fb923c',
              text: 'from-amber-300 to-orange-300',
              track: 'rgba(251, 191, 36, 0.15)',
              glow: 'rgba(245, 158, 11, 0.3)',
            }
          : {
              from: '#fb7185',
              to: '#f472b6',
              text: 'from-rose-300 to-pink-300',
              track: 'rgba(244, 63, 94, 0.15)',
              glow: 'rgba(244, 63, 94, 0.28)',
            }

  return (
    <div
      className="relative inline-flex items-center justify-center rounded-full"
      style={{
        width: size + 20,
        height: size + 20,
        boxShadow: `0 0 55px ${palette.glow}`,
      }}
    >
      {/* Slowly rotating orbital ring */}
      <svg
        width={size + 20}
        height={size + 20}
        className="absolute inset-0 animate-spin-slow opacity-50"
      >
        <circle
          cx={(size + 20) / 2}
          cy={(size + 20) / 2}
          r={(size + 12) / 2}
          fill="none"
          stroke={palette.from}
          strokeWidth="1.4"
          strokeDasharray="5 11"
        />
      </svg>

      {/* Main progress ring */}
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id={`ring-${gradId}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={palette.from} />
            <stop offset="100%" stopColor={palette.to} />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="rgba(5, 8, 16, 0.72)"
          stroke={palette.track}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#ring-${gradId})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className={`font-display text-5xl font-bold tracking-tight bg-gradient-to-br ${palette.text} bg-clip-text text-transparent`}
        >
          {displayScore}
        </span>
        <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-slate-400 mt-1">
          ATS Score
        </span>
      </div>
    </div>
  )
}
