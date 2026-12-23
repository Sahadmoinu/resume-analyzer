import { useEffect, useId, useState } from 'react'

export default function ScoreRing({ score = 0, size = 164, strokeWidth = 13 }) {
  const gradId = useId().replace(/:/g, '')
  const clamped = Math.max(0, Math.min(100, Number(score) || 0))
  const [displayScore, setDisplayScore] = useState(0)
  const [animatedPct, setAnimatedPct] = useState(0)

  useEffect(() => {
    const start = performance.now()
    const duration = 950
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
          from: '#10b981',
          to: '#06b6d4',
          text: 'from-emerald-600 to-teal-500',
          track: 'rgba(16, 185, 129, 0.14)',
          glow: 'rgba(16, 185, 129, 0.28)',
        }
      : clamped >= 65
        ? {
            from: '#6366f1',
            to: '#a855f7',
            text: 'from-indigo-600 to-violet-600',
            track: 'rgba(99, 102, 241, 0.14)',
            glow: 'rgba(139, 92, 246, 0.28)',
          }
        : clamped >= 45
          ? {
              from: '#f59e0b',
              to: '#f97316',
              text: 'from-amber-600 to-orange-500',
              track: 'rgba(245, 158, 11, 0.16)',
              glow: 'rgba(245, 158, 11, 0.26)',
            }
          : {
              from: '#f43f5e',
              to: '#ec4899',
              text: 'from-rose-600 to-pink-500',
              track: 'rgba(244, 63, 94, 0.14)',
              glow: 'rgba(244, 63, 94, 0.25)',
            }

  return (
    <div
      className="relative inline-flex items-center justify-center rounded-full"
      style={{
        width: size + 16,
        height: size + 16,
        boxShadow: `0 0 42px ${palette.glow}`,
      }}
    >
      {/* Slowly rotating dashed halo */}
      <svg
        width={size + 16}
        height={size + 16}
        className="absolute inset-0 animate-spin-slow opacity-45"
      >
        <circle
          cx={(size + 16) / 2}
          cy={(size + 16) / 2}
          r={(size + 10) / 2}
          fill="none"
          stroke={palette.from}
          strokeWidth="1.5"
          strokeDasharray="6 10"
        />
      </svg>

      {/* Main progress ring */}
      <svg width={size} height={size} className="-rotate-90 drop-shadow-sm">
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
          fill="rgba(255,255,255,0.85)"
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
          className={`text-5xl font-black tracking-tight bg-gradient-to-br ${palette.text} bg-clip-text text-transparent`}
        >
          {displayScore}
        </span>
        <span className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mt-0.5">
          Match / 100
        </span>
      </div>
    </div>
  )
}
