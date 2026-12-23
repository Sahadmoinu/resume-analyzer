import Navbar from './components/Navbar'
import HomePage from './pages/HomePage'

export default function App() {
  return (
    <div className="relative min-h-screen flex flex-col bg-slate-50 text-slate-900 overflow-x-clip">
      {/* Colorful Ambient Aurora Background */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden grid-bg">
        <div className="aurora-blob-1 absolute -top-32 -left-24 h-[420px] w-[420px] rounded-full bg-gradient-to-br from-indigo-400/30 via-violet-400/25 to-fuchsia-400/25 blur-3xl" />
        <div className="aurora-blob-2 absolute top-1/4 -right-32 h-[480px] w-[480px] rounded-full bg-gradient-to-bl from-cyan-400/25 via-sky-300/20 to-emerald-300/25 blur-3xl" />
        <div className="aurora-blob-3 absolute -bottom-32 left-1/3 h-[440px] w-[440px] rounded-full bg-gradient-to-tr from-fuchsia-300/25 via-pink-300/20 to-amber-200/30 blur-3xl" />
      </div>

      <Navbar />
      <div className="flex-1">
        <HomePage />
      </div>
      <footer className="border-t border-white/70 bg-white/60 backdrop-blur-md py-5 text-center text-xs font-medium text-slate-500">
        <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 bg-clip-text text-transparent font-bold">
          ResumeIQ
        </span>{' '}
        · React + Laravel 12 + Python FastAPI + Gemini AI
      </footer>
    </div>
  )
}
