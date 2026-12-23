import { useEffect, useState } from 'react'
import { FileSearch, Sparkles } from 'lucide-react'
import { fetchHealth } from '../lib/api'

export default function Navbar() {
  const [health, setHealth] = useState(null)

  useEffect(() => {
    let active = true
    fetchHealth()
      .then((data) => active && setHealth(data))
      .catch(() => active && setHealth({ status: 'offline' }))
    return () => {
      active = false
    }
  }, [])

  const aiService = health?.ai_service || health
  const geminiOk = aiService?.ai?.configured && aiService?.ai?.model_available
  const aiOk = aiService?.status === 'ok'

  return (
    <header className="sticky top-0 z-40 border-b border-white/60 bg-white/70 backdrop-blur-xl shadow-xs shadow-indigo-500/5">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <a href="/" className="flex items-center gap-2.5 group">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-500 text-white shadow-lg shadow-indigo-500/30 transition-transform duration-300 group-hover:scale-105 group-hover:rotate-3 animate-gradient-bg">
            <FileSearch className="h-5 w-5" />
            <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-300 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-cyan-300" />
            </span>
          </div>
          <div className="leading-tight">
            <span className="text-lg font-extrabold tracking-tight bg-gradient-to-r from-indigo-700 via-violet-600 to-fuchsia-600 bg-clip-text text-transparent">
              ResumeIQ
            </span>
            <span className="hidden sm:block text-[10px] font-semibold uppercase tracking-widest text-slate-400">
              AI Powered · Gemini
            </span>
          </div>
        </a>

        <div className="flex items-center gap-2.5">
          {health && (
            <div
              title={
                geminiOk
                  ? `FastAPI & Gemini (${aiService.ai.configured_model}) ready`
                  : aiOk
                    ? 'FastAPI ready — add GEMINI_API_KEY in ai-service/.env for AI feedback'
                    : 'Backend or FastAPI service offline'
              }
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold shadow-2xs transition-all ${
                geminiOk
                  ? 'border-emerald-200 bg-gradient-to-r from-emerald-50 to-teal-50 text-emerald-700'
                  : aiOk
                    ? 'border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 text-amber-700'
                    : 'border-rose-200 bg-gradient-to-r from-rose-50 to-pink-50 text-rose-700'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  geminiOk ? 'bg-emerald-500 animate-pulse shadow-sm shadow-emerald-400' : aiOk ? 'bg-amber-500' : 'bg-rose-500'
                }`}
              />
              {geminiOk ? (
                <>
                  <Sparkles className="h-3 w-3 text-emerald-600" />
                  <span>Gemini Ready</span>
                </>
              ) : aiOk ? (
                <span>Add Gemini Key</span>
              ) : (
                <span>AI Offline</span>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
