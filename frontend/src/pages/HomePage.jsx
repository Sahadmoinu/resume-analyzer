import { useEffect, useRef, useState } from 'react'
import {
  AlertCircle,
  ArrowRight,
  Brain,
  CheckCircle2,
  Cpu,
  Download,
  FileSearch,
  FileText,
  ScanText,
  ShieldCheck,
  Sparkles,
  Target,
  UploadCloud,
  X,
  Zap,
} from 'lucide-react'
import { analyzeResume, extractErrorMessage } from '../lib/api'
import ResultsView from '../components/ResultsView'

const SAMPLE_JD = `Full-Stack Software Engineer (Laravel + React + Python)

We are looking for a Full-Stack Engineer with 2+ years of experience building scalable web applications.

Requirements:
- Strong proficiency in PHP (Laravel), REST API design, and MySQL database modeling
- Experience building modern frontends with React, JavaScript/TypeScript, and Tailwind CSS
- Familiarity with Python and FastAPI for microservices or AI/NLP pipelines
- Solid understanding of Git, Docker, CI/CD, and Linux deployment environments
- Experience integrating LLM APIs (Gemini API or OpenAI API) is a strong plus
- Knowledge of automated testing (PHPUnit, Pytest, or Jest) and Redis caching
- Excellent communication, problem solving, and Agile collaboration skills`

const ALLOWED_EXTENSIONS = ['.pdf', '.docx', '.txt', '.png', '.jpg', '.jpeg', '.webp']

const SCAN_STEPS = [
  { icon: ScanText, label: 'Extracting resume text (PDF / DOCX / OCR)', color: 'from-cyan-500 to-blue-500' },
  { icon: Target, label: 'Matching skills, keywords & ATS score', color: 'from-indigo-500 to-violet-500' },
  { icon: Brain, label: 'Generating personalized Gemini AI feedback', color: 'from-violet-500 to-fuchsia-500' },
]

export default function HomePage() {
  const fileInputRef = useRef(null)
  const [file, setFile] = useState(null)
  const [dragActive, setDragActive] = useState(false)
  const [jobTitle, setJobTitle] = useState('')
  const [jobDescription, setJobDescription] = useState('')
  const [useAi, setUseAi] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [scanStage, setScanStage] = useState(0)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  useEffect(() => {
    if (!submitting) {
      setScanStage(0)
      return
    }
    const t1 = setTimeout(() => setScanStage(1), 1600)
    const t2 = useAi ? setTimeout(() => setScanStage(2), 3400) : null
    return () => {
      clearTimeout(t1)
      if (t2) clearTimeout(t2)
    }
  }, [submitting, useAi])

  const pickFile = (candidate) => {
    if (!candidate) return
    const lower = candidate.name.toLowerCase()
    const ok = ALLOWED_EXTENSIONS.some((ext) => lower.endsWith(ext))
    if (!ok) {
      setError('Please upload a PDF, DOCX, TXT, or image resume.')
      return
    }
    if (candidate.size > 10 * 1024 * 1024) {
      setError('Resume file must be 10 MB or smaller.')
      return
    }
    setError('')
    setFile(candidate)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    pickFile(e.dataTransfer.files?.[0])
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!file) {
      setError('Please upload your resume file (PDF, DOCX, or TXT).')
      return
    }
    if (jobDescription.trim().length < 20) {
      setError('Please paste a job description (at least 20 characters).')
      return
    }

    setSubmitting(true)
    try {
      const data = await analyzeResume({
        file,
        jobTitle: jobTitle.trim(),
        jobDescription: jobDescription.trim(),
        useAi,
      })
      setResult(data)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      setError(extractErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  const handleReset = () => {
    setResult(null)
    setError('')
    setFile(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (result) {
    return (
      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-10">
        <ResultsView data={result} onReset={handleReset} />
      </main>
    )
  }

  const visibleSteps = useAi ? SCAN_STEPS : SCAN_STEPS.slice(0, 2)

  return (
    <main className="relative mx-auto max-w-6xl px-4 sm:px-6 py-10 sm:py-14">
      {/* Live AI Scanning Overlay */}
      {submitting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 backdrop-blur-md p-4 animate-fade-in">
          <div className="w-full max-w-md rounded-3xl border border-white/60 bg-white/95 p-8 shadow-2xl shadow-indigo-900/25 text-center space-y-6">
            <div className="relative mx-auto flex h-20 w-20 items-center justify-center">
              <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-indigo-500 via-violet-500 to-fuchsia-500 opacity-30 blur-xl animate-pulse" />
              <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-indigo-600 border-r-fuchsia-500 animate-spin" />
              <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 text-white shadow-lg">
                <Sparkles className="h-7 w-7 animate-pulse" />
              </div>
            </div>

            <div>
              <h2 className="text-xl font-extrabold tracking-tight text-slate-900">
                {useAi ? 'Analyzing with Gemini AI...' : 'Computing ATS Score...'}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {useAi
                  ? 'Generating tailored feedback using Google Gemini API.'
                  : 'Running instant deterministic extraction & skill matching.'}
              </p>
            </div>

            <div className="space-y-2.5 text-left">
              {visibleSteps.map(({ icon: Icon, label, color }, idx) => {
                const done = idx < scanStage
                const active = idx === scanStage
                return (
                  <div
                    key={label}
                    className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-all duration-300 ${
                      done
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                        : active
                          ? 'border-indigo-200 bg-indigo-50/90 text-indigo-800 shadow-xs'
                          : 'border-slate-100 bg-slate-50 text-slate-400'
                    }`}
                  >
                    <div
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-white ${
                        done
                          ? 'bg-emerald-500'
                          : active
                            ? `bg-gradient-to-br ${color} animate-pulse`
                            : 'bg-slate-200 text-slate-400'
                      }`}
                    >
                      {done ? <CheckCircle2 className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
                    </div>
                    <span>{label}</span>
                  </div>
                )
              })}
            </div>

            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-500 via-indigo-500 to-fuchsia-500 animate-gradient-bg transition-all duration-700"
                style={{
                  width: `${Math.min(95, ((scanStage + 1) / visibleSteps.length) * 85 + 8)}%`,
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <div className="text-center max-w-3xl mx-auto mb-10 animate-fade-in">
        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-white/80 backdrop-blur-sm px-4 py-1.5 text-xs font-bold text-indigo-700 shadow-sm shadow-indigo-500/10 mb-5 animate-pop-in">
          <span className="flex h-2 w-2 rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500 animate-pulse" />
          No login required · Instant ATS Score · Google Gemini AI
        </div>

        <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-slate-900 leading-[1.08]">
          Make your resume{' '}
          <span className="bg-gradient-to-r from-indigo-600 via-fuchsia-500 to-cyan-500 bg-clip-text text-transparent animate-gradient-text">
            impossible to ignore
          </span>
        </h1>

        <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto">
          Drop your PDF or DOCX resume and paste any job description. Get a colorful ATS breakdown,
          missing skills radar, and tailored AI coaching powered by{' '}
          <span className="font-semibold text-violet-700">FastAPI + Gemini</span>.
        </p>

        {/* Quick capability badges */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          {[
            { icon: FileSearch, text: 'PDF & DOCX OCR', cls: 'bg-cyan-50 text-cyan-700 border-cyan-200' },
            { icon: Target, text: 'Skill Gap Analysis', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
            { icon: Sparkles, text: 'AI Summary Rewrite', cls: 'bg-violet-50 text-violet-700 border-violet-200' },
            { icon: Cpu, text: 'Gemini 2.5 Flash', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
          ].map(({ icon: Icon, text, cls }, i) => (
            <span
              key={text}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold shadow-2xs animate-pop-in ${cls}`}
              style={{ animationDelay: `${120 + i * 60}ms` }}
            >
              <Icon className="h-3.5 w-3.5" />
              {text}
            </span>
          ))}
        </div>
      </div>

      {/* Main Upload Form Card with gradient halo */}
      <div className="relative animate-fade-in delay-2">
        <div className="absolute -inset-1 rounded-[2rem] bg-gradient-to-r from-indigo-500 via-fuchsia-500 to-cyan-500 opacity-20 blur-xl animate-gradient-bg pointer-events-none" />

        <form
          onSubmit={handleSubmit}
          className="relative glass-panel rounded-[1.75rem] border border-white/80 p-6 sm:p-9 shadow-2xl shadow-indigo-900/10 space-y-6"
        >
          {error && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-gradient-to-r from-rose-50 to-pink-50 px-4 py-3 text-sm font-medium text-rose-700 animate-pop-in">
              <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-7">
            {/* Left: File Upload */}
            <div className="flex flex-col">
              <div className="flex items-center justify-between mb-2.5">
                <label className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-500 to-indigo-600 text-xs font-black text-white shadow-sm">
                    1
                  </span>
                  Upload Resume <span className="text-rose-500">*</span>
                </label>
                <a
                  href="/sample_resume.pdf"
                  download="sample_resume.pdf"
                  className="inline-flex items-center gap-1 rounded-full bg-indigo-50 border border-indigo-200/80 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100 hover:-translate-y-0.5 transition-all"
                >
                  <Download className="h-3 w-3" />
                  Sample PDF
                </a>
              </div>

              <div
                onDragEnter={(e) => {
                  e.preventDefault()
                  setDragActive(true)
                }}
                onDragOver={(e) => {
                  e.preventDefault()
                  setDragActive(true)
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`group relative flex-1 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition-all duration-300 cursor-pointer min-h-[235px] overflow-hidden ${
                  dragActive
                    ? 'border-indigo-500 bg-gradient-to-br from-indigo-50 via-violet-50 to-fuchsia-50 scale-[1.01] shadow-lg shadow-indigo-500/15'
                    : file
                      ? 'border-emerald-400 bg-gradient-to-br from-emerald-50/80 via-teal-50/50 to-cyan-50/60'
                      : 'border-indigo-200 bg-gradient-to-br from-slate-50/90 via-indigo-50/30 to-violet-50/30 hover:border-indigo-400 hover:shadow-md hover:shadow-indigo-500/10'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.txt,.png,.jpg,.jpeg,.webp"
                  className="hidden"
                  onChange={(e) => pickFile(e.target.files?.[0])}
                />

                {file ? (
                  <div className="space-y-3 animate-pop-in">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/30">
                      <FileText className="h-7 w-7" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900 break-all">{file.name}</p>
                      <p className="text-xs font-medium text-emerald-700 mt-0.5">
                        {(file.size / 1024).toFixed(1)} KB · Ready to scan
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        setFile(null)
                        if (fileInputRef.current) fileInputRef.current.value = ''
                      }}
                      className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-white px-3 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 text-white shadow-lg shadow-indigo-500/30 animate-bounce-soft group-hover:scale-110 transition-transform">
                      <UploadCloud className="h-7 w-7" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800">
                        Drag & drop your resume, or{' '}
                        <span className="bg-gradient-to-r from-indigo-600 to-fuchsia-600 bg-clip-text text-transparent underline decoration-indigo-400">
                          browse files
                        </span>
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        PDF, DOCX, TXT or image · Up to 10 MB
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-4">
                <label htmlFor="jobTitle" className="block text-sm font-bold text-slate-800 mb-1.5">
                  Target Role Title{' '}
                  <span className="text-xs font-normal text-slate-400">(optional)</span>
                </label>
                <input
                  id="jobTitle"
                  type="text"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="e.g. Full-Stack Laravel & React Developer"
                  className="w-full rounded-xl border border-slate-200 bg-white/90 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 shadow-2xs focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/15 transition-all"
                />
              </div>
            </div>

            {/* Right: Job Description */}
            <div className="flex flex-col">
              <div className="flex items-center justify-between mb-2.5">
                <label htmlFor="jd" className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-600 text-xs font-black text-white shadow-sm">
                    2
                  </span>
                  Paste Job Description <span className="text-rose-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setJobTitle('Full-Stack Software Engineer')
                    setJobDescription(SAMPLE_JD)
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-fuchsia-50 border border-fuchsia-200/80 px-2.5 py-1 text-[11px] font-semibold text-fuchsia-700 hover:bg-fuchsia-100 hover:-translate-y-0.5 transition-all cursor-pointer"
                >
                  <Sparkles className="h-3 w-3" />
                  Load sample JD
                </button>
              </div>
              <textarea
                id="jd"
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the full job requirements, responsibilities, and skills here..."
                className="flex-1 min-h-[305px] w-full resize-none rounded-2xl border border-slate-200 bg-white/90 p-4 text-sm text-slate-800 leading-relaxed placeholder:text-slate-400 shadow-2xs focus:border-violet-500 focus:outline-none focus:ring-4 focus:ring-violet-500/15 transition-all"
              />
              <div className="mt-1.5 flex items-center justify-between text-xs text-slate-400">
                <span>Tip: Include skills & years of experience for sharper scoring</span>
                <span className="font-semibold text-slate-500">{jobDescription.length} chars</span>
              </div>
            </div>
          </div>

          {/* Bottom Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-slate-200/70 pt-5">
            <label className="group flex items-center gap-3.5 rounded-2xl border border-violet-200/70 bg-gradient-to-r from-violet-50/80 via-indigo-50/60 to-fuchsia-50/60 px-4 py-3 cursor-pointer select-none hover:border-violet-300 transition-all">
              <div className="relative">
                <input
                  type="checkbox"
                  checked={useAi}
                  onChange={(e) => setUseAi(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="h-6 w-11 rounded-full bg-slate-300 peer-checked:bg-gradient-to-r peer-checked:from-indigo-600 peer-checked:to-fuchsia-600 transition-all" />
                <div className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform peer-checked:translate-x-5" />
              </div>
              <div>
                <span className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-violet-600" />
                  Gemini AI Feedback
                </span>
                <span className="text-[11px] text-slate-500">
                  {useAi
                    ? 'Full rewrite, tips & interview prep enabled'
                    : 'Fast mode — instant ATS score & skills only'}
                </span>
              </div>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="btn-shimmer animate-pulse-ring inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 animate-gradient-bg px-8 py-3.5 text-sm font-extrabold text-white shadow-xl shadow-indigo-500/30 hover:shadow-2xl hover:shadow-fuchsia-500/35 hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed transition-all cursor-pointer"
            >
              <Zap className="h-4 w-4" />
              Analyze Resume Now
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </form>
      </div>

      {/* Colorful Feature Bento Grid */}
      <div className="mt-14 grid grid-cols-1 sm:grid-cols-3 gap-5">
        {[
          {
            icon: Zap,
            title: 'Weighted ATS Score',
            desc: 'Instant 0–100 score across Skill Match (55%), Keywords (20%), Experience (15%), and Format (10%).',
            grad: 'from-cyan-500 to-blue-600',
            bg: 'from-cyan-50/70 via-white to-blue-50/50',
            border: 'border-cyan-200/70',
          },
          {
            icon: Target,
            title: 'Skill Gap Radar',
            desc: 'Highlights exact technologies matched, missing skills to focus on, and overlooked JD keywords.',
            grad: 'from-rose-500 to-pink-600',
            bg: 'from-rose-50/70 via-white to-pink-50/50',
            border: 'border-rose-200/70',
          },
          {
            icon: ShieldCheck,
            title: 'Google Gemini AI Coaching',
            desc: 'Deep coaching, summary rewrites, and interview questions powered fast by Gemini 2.5 Flash.',
            grad: 'from-violet-600 to-fuchsia-600',
            bg: 'from-violet-50/70 via-white to-fuchsia-50/50',
            border: 'border-violet-200/70',
          },
        ].map(({ icon: Icon, title, desc, grad, bg, border }, i) => (
          <div
            key={title}
            className={`card-lift rounded-2xl border ${border} bg-gradient-to-br ${bg} p-6 shadow-sm animate-fade-in`}
            style={{ animationDelay: `${260 + i * 90}ms` }}
          >
            <div
              className={`mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${grad} text-white shadow-md`}
            >
              <Icon className="h-5 w-5" />
            </div>
            <h3 className="text-base font-extrabold text-slate-900">{title}</h3>
            <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-slate-600">{desc}</p>
          </div>
        ))}
      </div>
    </main>
  )
}
