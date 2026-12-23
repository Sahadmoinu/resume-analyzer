import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowRight, FileSearch, Sparkles, Zap } from 'lucide-react'
import { fetchHealth } from '../lib/api'

export default function Navbar() {
  const location = useLocation()
  const [health, setHealth] = useState(null)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    let active = true
    fetchHealth()
      .then((data) => active && setHealth(data))
      .catch(() => active && setHealth({ status: 'offline' }))
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const aiService = health?.ai_service || health
  const geminiOk = aiService?.ai?.configured && aiService?.ai?.model_available
  const aiOk = aiService?.status === 'ok'
  const isLanding = location.pathname === '/'

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
        scrolled || !isLanding
          ? 'bg-[#050810]/80 backdrop-blur-xl border-b border-white/10 shadow-lg shadow-black/30'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-5 sm:px-8">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 via-emerald-400 to-teal-500 text-slate-950 shadow-lg shadow-cyan-500/25 transition-transform duration-300 group-hover:scale-105 group-hover:rotate-3">
            <FileSearch className="h-5 w-5 stroke-[2.5]" />
          </div>
          <div className="leading-tight">
            <span className="font-display text-lg font-bold tracking-tight text-white">
              Resume<span className="text-cyan-400">IQ</span>
            </span>
            <span className="hidden sm:block text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">
              AI Intelligence
            </span>
          </div>
        </Link>

        {/* Center Nav */}
        <nav className="hidden md:flex items-center gap-1 rounded-full bg-white/5 border border-white/10 p-1 backdrop-blur-md">
          <Link
            to="/"
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
              isLanding
                ? 'bg-white/15 text-white shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Overview
          </Link>
          {isLanding && (
            <>
              <a
                href="#how-it-works"
                className="px-4 py-1.5 rounded-full text-xs font-semibold text-slate-300 hover:text-white transition-colors"
              >
                How It Works
              </a>
              <a
                href="#features"
                className="px-4 py-1.5 rounded-full text-xs font-semibold text-slate-300 hover:text-white transition-colors"
              >
                Features
              </a>
            </>
          )}
          <Link
            to="/analyzer"
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
              !isLanding
                ? 'bg-gradient-to-r from-cyan-500/25 to-emerald-500/25 text-cyan-300 ring-1 ring-cyan-400/30'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Zap className="h-3 w-3" />
            Analyzer
          </Link>
        </nav>

        {/* Right Status + CTA */}
        <div className="flex items-center gap-3">
          {health && (
            <div
              title={
                geminiOk
                  ? `FastAPI & Gemini (${aiService.ai.configured_model}) ready`
                  : aiOk
                    ? 'FastAPI ready — add GEMINI_API_KEY for AI feedback'
                    : 'AI service offline'
              }
              className={`hidden sm:inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-semibold backdrop-blur-md ${
                geminiOk
                  ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300'
                  : aiOk
                    ? 'border-amber-400/30 bg-amber-500/10 text-amber-300'
                    : 'border-rose-400/30 bg-rose-500/10 text-rose-300'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  geminiOk ? 'bg-emerald-400 animate-pulse' : aiOk ? 'bg-amber-400' : 'bg-rose-400'
                }`}
              />
              {geminiOk ? (
                <>
                  <Sparkles className="h-3 w-3" />
                  <span>Gemini Ready</span>
                </>
              ) : aiOk ? (
                <span>ATS Ready</span>
              ) : (
                <span>AI Offline</span>
              )}
            </div>
          )}

          {isLanding ? (
            <Link
              to="/analyzer"
              className="btn-shimmer inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-cyan-400 via-emerald-400 to-teal-400 px-4 py-2 text-xs font-bold text-slate-950 shadow-lg shadow-cyan-500/20 hover:scale-105 transition-transform"
            >
              Launch App
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <Link
              to="/"
              className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/10 transition-colors"
            >
              Back Home
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}
