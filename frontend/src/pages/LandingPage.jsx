import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  Brain,
  Check,
  CheckCircle2,
  Cpu,
  Download,
  FileSearch,
  Lock,
  ScanText,
  Sparkles,
  Target,
  TrendingUp,
  Zap,
} from 'lucide-react'

const FEATURES = [
  {
    icon: ScanText,
    title: 'Precision PDF & DOCX Parsing',
    desc: 'Layout-aware text extraction with PyMuPDF, pypdf fallback, and DOCX table parsing for clean ATS reading.',
    accent: 'from-cyan-400 to-sky-500',
    glow: 'group-hover:shadow-cyan-500/20',
  },
  {
    icon: Target,
    title: 'Missing Skills Radar',
    desc: 'Instantly separates matched skills, missing job requirements, and overlooked JD keywords with alias normalization.',
    accent: 'from-emerald-400 to-teal-500',
    glow: 'group-hover:shadow-emerald-500/20',
  },
  {
    icon: Brain,
    title: 'Gemini 2.5 Flash Coaching',
    desc: 'Tailored recruiter feedback, concrete bullet improvements, interview prep questions, and a ready-to-copy summary rewrite.',
    accent: 'from-amber-400 to-orange-500',
    glow: 'group-hover:shadow-amber-500/20',
  },
  {
    icon: Zap,
    title: 'Results in ~4 Seconds',
    desc: 'No slow local CPU waits. Deterministic ATS scoring plus fast cloud Gemini AI inference in one smooth pass.',
    accent: 'from-sky-400 to-indigo-500',
    glow: 'group-hover:shadow-sky-500/20',
  },
  {
    icon: Lock,
    title: 'Zero Login · Zero Storage',
    desc: 'Completely stateless and privacy-first. Your resume is analyzed in memory and never stored in any database.',
    accent: 'from-rose-400 to-pink-500',
    glow: 'group-hover:shadow-rose-500/20',
  },
  {
    icon: TrendingUp,
    title: 'Print-Ready Reports',
    desc: 'Export a clean white PDF report directly from your browser with one click to track your revisions.',
    accent: 'from-teal-400 to-cyan-500',
    glow: 'group-hover:shadow-teal-500/20',
  },
]

const STEPS = [
  {
    num: '01',
    title: 'Upload Your Resume',
    desc: 'Drop a PDF, DOCX, or TXT file — or try our ready-made sample resume with a single click.',
    color: 'text-cyan-400',
    ring: 'border-cyan-400/30 bg-cyan-500/10',
  },
  {
    num: '02',
    title: 'Paste the Job Description',
    desc: 'Add any role description so the engine extracts required skills, keywords, and years of experience.',
    color: 'text-emerald-400',
    ring: 'border-emerald-400/30 bg-emerald-500/10',
  },
  {
    num: '03',
    title: 'Get Score & AI Rewrite',
    desc: 'See your animated 0–100 ATS score, close missing skill gaps, and copy a tailored summary rewrite.',
    color: 'text-amber-400',
    ring: 'border-amber-400/30 bg-amber-500/10',
  },
]

export default function LandingPage() {
  return (
    <div className="relative">
      {/* FULL-SCREEN HERO WITH BESPOKE BACKGROUND IMAGE */}
      <section className="relative min-h-screen flex items-center overflow-hidden pt-20 pb-16">
        <div className="bg-layer pointer-events-none absolute inset-0 overflow-hidden">
          <img
            src="/images/hero-bg.jpg"
            alt=""
            className="h-full w-full object-cover object-center animate-ken-burns opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#050810]/95 via-[#050810]/72 to-[#050810]/45" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050810] via-transparent to-[#050810]/55" />
        </div>

        <div className="relative mx-auto max-w-7xl w-full px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-7 space-y-7 animate-fade-up">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-4 py-1.5 text-xs font-semibold text-cyan-200 backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              Free · No Signup · Powered by Gemini 2.5 Flash
            </div>

            <h1 className="font-display text-4xl sm:text-6xl xl:text-[68px] font-bold tracking-tight leading-[1.03] text-white">
              Turn every resume into an{' '}
              <span className="bg-gradient-to-r from-cyan-300 via-emerald-300 to-amber-200 bg-clip-text text-transparent animate-gradient-text">
                interview magnet.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
              Upload your resume and any job description. ResumeIQ delivers a sharp ATS match score,
              exact missing skills, and tailored Gemini AI rewrites in seconds — completely free and
              stateless.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                to="/analyzer"
                className="btn-shimmer animate-pulse-glow inline-flex items-center gap-2.5 rounded-2xl bg-gradient-to-r from-cyan-400 via-emerald-400 to-teal-400 px-8 py-4 text-sm sm:text-base font-extrabold text-slate-950 hover:scale-[1.03] transition-transform"
              >
                <Zap className="h-5 w-5" />
                Analyze My Resume
                <ArrowRight className="h-5 w-5" />
              </Link>

              <a
                href="/sample_resume.pdf"
                download="sample_resume.pdf"
                className="inline-flex items-center gap-2 rounded-2xl border border-white/20 bg-white/5 px-6 py-4 text-sm font-semibold text-white backdrop-blur-md hover:bg-white/10 hover:border-cyan-400/40 transition-all"
              >
                <Download className="h-4 w-4 text-cyan-300" />
                Sample PDF
              </a>
            </div>

            {/* Trust strip */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-xs font-medium text-slate-400">
              {['No account required', 'Zero database storage', 'PDF / DOCX / TXT'].map((t) => (
                <span key={t} className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  {t}
                </span>
              ))}
            </div>
          </div>

          {/* Right Floating Interactive Preview Card */}
          <div className="lg:col-span-5 hidden lg:block animate-fade-up delay-2">
            <div className="relative animate-float-slow">
              <div className="absolute -inset-1 rounded-[2rem] bg-gradient-to-br from-cyan-400/30 via-emerald-400/20 to-amber-300/20 blur-2xl" />
              <div className="relative glass-dark-strong rounded-[1.75rem] p-7 shadow-2xl shadow-black/50 space-y-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 to-emerald-400 text-slate-950">
                      <FileSearch className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">Live Match Preview</div>
                      <div className="text-[10px] text-slate-400">Full-Stack Engineer</div>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                    <Sparkles className="h-3 w-3" />
                    Strong Match
                  </span>
                </div>

                {/* Fake sleek mini ring */}
                <div className="flex items-center gap-6 rounded-2xl bg-black/35 border border-white/10 p-5">
                  <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
                    <svg className="h-24 w-24 -rotate-90" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(16,185,129,0.16)" strokeWidth="10" />
                      <circle
                        cx="50"
                        cy="50"
                        r="42"
                        fill="none"
                        stroke="url(#previewGrad)"
                        strokeWidth="10"
                        strokeLinecap="round"
                        strokeDasharray="264"
                        strokeDashoffset="42"
                      />
                      <defs>
                        <linearGradient id="previewGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#34d399" />
                          <stop offset="100%" stopColor="#22d3ee" />
                        </linearGradient>
                      </defs>
                    </svg>
                    <span className="font-display absolute text-2xl font-bold text-white">84</span>
                  </div>
                  <div className="space-y-2.5 flex-1">
                    {[
                      { label: 'Skills', pct: '88%', color: 'from-cyan-400 to-emerald-400' },
                      { label: 'Keywords', pct: '76%', color: 'from-emerald-400 to-teal-400' },
                      { label: 'Experience', pct: '100%', color: 'from-amber-400 to-orange-400' },
                    ].map((b) => (
                      <div key={b.label} className="space-y-1">
                        <div className="flex justify-between text-[11px] font-semibold">
                          <span className="text-slate-300">{b.label}</span>
                          <span className="text-white">{b.pct}</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                          <div className={`h-full rounded-full bg-gradient-to-r ${b.color}`} style={{ width: b.pct }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Sample Pills */}
                <div className="space-y-2">
                  <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    Skills Detected
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {['React', 'Laravel', 'Python', 'FastAPI', 'MySQL'].map((s) => (
                      <span
                        key={s}
                        className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-400/25 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300"
                      >
                        <Check className="h-3 w-3" />
                        {s}
                      </span>
                    ))}
                    {['Docker', 'TypeScript'].map((s) => (
                      <span
                        key={s}
                        className="rounded-full bg-rose-500/15 border border-rose-400/25 px-2.5 py-0.5 text-[11px] font-semibold text-rose-300"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <Link
                  to="/analyzer"
                  className="flex items-center justify-between rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-xs font-semibold text-cyan-300 hover:bg-white/10 hover:border-cyan-400/40 transition-all"
                >
                  <span>Try it with your own resume</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Scroll Cue */}
        <a
          href="#how-it-works"
          className="absolute bottom-7 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400 hover:text-cyan-300 transition-colors"
        >
          <span>Scroll</span>
          <span className="h-7 w-4 rounded-full border border-white/25 flex justify-center pt-1.5">
            <span className="h-1.5 w-1 rounded-full bg-cyan-300 animate-bounce" />
          </span>
        </a>
      </section>

      {/* STATS STRIP */}
      <section className="relative border-y border-white/10 bg-[#070b14]">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 py-10 grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
          {[
            { val: '130+', label: 'Skills & Aliases Tracked', cls: 'text-cyan-300' },
            { val: '~4s', label: 'Avg. Gemini Analysis Time', cls: 'text-emerald-300' },
            { val: '4-Axis', label: 'Weighted ATS Score Formula', cls: 'text-amber-300' },
            { val: '$0', label: 'Free & Stateless Forever', cls: 'text-white' },
          ].map((s) => (
            <div key={s.label}>
              <div className={`font-display text-3xl sm:text-4xl font-bold ${s.cls}`}>{s.val}</div>
              <div className="mt-1 text-xs font-medium text-slate-400">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="relative py-24 overflow-hidden bg-[#050810] subtle-grid">
        <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-80 w-[700px] rounded-full bg-cyan-500/10 blur-[120px]" />

        <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-cyan-400">
              Simple Workflow
            </span>
            <h2 className="mt-3 font-display text-3xl sm:text-5xl font-bold tracking-tight text-white">
              Three steps to a stronger resume
            </h2>
            <p className="mt-4 text-slate-400 text-sm sm:text-base">
              No forms, no accounts, no waiting. Go from raw PDF to recruiter-ready feedback in seconds.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {STEPS.map((step, i) => (
              <div
                key={step.num}
                className="glass-dark card-hover-dark rounded-3xl p-8 animate-fade-up"
                style={{ animationDelay: `${i * 90}ms` }}
              >
                <div
                  className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl border font-display text-lg font-bold ${step.ring} ${step.color}`}
                >
                  {step.num}
                </div>
                <h3 className="mt-6 font-display text-xl font-bold text-white">{step.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-400">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES BENTO */}
      <section id="features" className="relative py-24 overflow-hidden">
        <div className="bg-layer pointer-events-none absolute inset-0">
          <img
            src="/images/analyzer-bg.jpg"
            alt=""
            className="h-full w-full object-cover opacity-70"
          />
          <div className="absolute inset-0 bg-[#050810]/65" />
        </div>

        <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div className="max-w-xl">
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-emerald-400">
                Built for Clarity
              </span>
              <h2 className="mt-3 font-display text-3xl sm:text-5xl font-bold tracking-tight text-white">
                Everything recruiters check, automated.
              </h2>
            </div>
            <Link
              to="/analyzer"
              className="inline-flex items-center gap-2 text-sm font-bold text-cyan-300 hover:text-cyan-200 transition-colors"
            >
              Open Analyzer
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map(({ icon: Icon, title, desc, accent, glow }) => (
              <div
                key={title}
                className={`group glass-dark card-hover-dark rounded-3xl p-7 shadow-xl ${glow}`}
              >
                <div
                  className={`mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${accent} text-slate-950 shadow-lg transition-transform duration-300 group-hover:scale-110`}
                >
                  <Icon className="h-6 w-6 stroke-[2.2]" />
                </div>
                <h3 className="font-display text-lg font-bold text-white">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA BANNER */}
      <section className="relative py-24 px-5 sm:px-8 bg-[#050810]">
        <div className="mx-auto max-w-5xl relative overflow-hidden rounded-[2.25rem] border border-cyan-400/25 p-10 sm:p-16 text-center">
          <div className="bg-layer pointer-events-none absolute inset-0">
            <img
              src="/images/hero-bg.jpg"
              alt=""
              className="h-full w-full object-cover opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#050810]/90 via-[#050810]/70 to-[#050810]/75" />
          </div>

          <div className="relative space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-300">
              <Cpu className="h-3.5 w-3.5" />
              Ready right now in your browser
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white">
              See your match score in seconds.
            </h2>
            <p className="mx-auto max-w-xl text-sm sm:text-base text-slate-300">
              No credit card, no sign-up walls, no waiting. Upload your resume and discover exactly
              what to improve before you apply.
            </p>
            <div className="pt-2">
              <Link
                to="/analyzer"
                className="btn-shimmer inline-flex items-center gap-2.5 rounded-2xl bg-gradient-to-r from-cyan-400 via-emerald-400 to-teal-400 px-9 py-4 text-base font-extrabold text-slate-950 shadow-2xl shadow-cyan-500/25 hover:scale-105 transition-transform"
              >
                Go to Resume Analyzer
                <ArrowRight className="h-5 w-5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
