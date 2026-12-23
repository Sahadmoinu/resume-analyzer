import { useEffect, useRef, useState } from 'react'
import {
  AlertCircle,
  ArrowRight,
  Brain,
  CheckCircle2,
  Download,
  FileText,
  ScanText,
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
  { icon: ScanText, label: 'Extracting resume text (PDF / DOCX)', color: 'from-cyan-400 to-sky-500' },
  { icon: Target, label: 'Matching skills, keywords & ATS score', color: 'from-emerald-400 to-teal-500' },
  { icon: Brain, label: 'Generating Gemini AI feedback & rewrite', color: 'from-amber-400 to-orange-500' },
]

export default function AnalyzerPage() {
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
    const t1 = setTimeout(() => setScanStage(1), 900)
    const t2 = useAi ? setTimeout(() => setScanStage(2), 1900) : null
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

  const visibleSteps = useAi ? SCAN_STEPS : SCAN_STEPS.slice(0, 2)

  return (
    <div className="relative min-h-screen pt-24 pb-16 overflow-hidden">
      {/* Studio Background Image */}
      <div className="bg-layer pointer-events-none fixed inset-0 -z-10">
        <img
          src="/images/analyzer-bg.jpg"
          alt=""
          className="h-full w-full object-cover opacity-90"
        />
        <div className="absolute inset-0 bg-[#050810]/55" />
      </div>

      {/* Live Scanning Overlay */}
      {submitting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-lg p-4 animate-fade-up">
          <div className="glass-dark-strong w-full max-w-md rounded-3xl p-8 text-center shadow-2xl space-y-6">
            <div className="relative mx-auto flex h-20 w-20 items-center justify-center">
              <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-cyan-400 via-emerald-400 to-amber-300 opacity-30 blur-xl animate-pulse" />
              <div className="absolute inset-0 rounded-full border-4 border-white/10 border-t-cyan-400 border-r-emerald-400 animate-spin" />
              <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-emerald-400 text-slate-950 shadow-lg">
                <Sparkles className="h-7 w-7" />
              </div>
            </div>

            <div>
              <h2 className="font-display text-xl font-bold text-white">
                {useAi ? 'Analyzing with Gemini AI...' : 'Computing ATS Score...'}
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                {useAi
                  ? 'Reading resume, scoring skills, and generating feedback (~4s).'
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
                        ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300'
                        : active
                          ? 'border-cyan-400/35 bg-cyan-500/10 text-cyan-200'
                          : 'border-white/10 bg-white/5 text-slate-500'
                    }`}
                  >
                    <div
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                        done
                          ? 'bg-emerald-400 text-slate-950'
                          : active
                            ? `bg-gradient-to-br ${color} text-slate-950 animate-pulse`
                            : 'bg-white/10 text-slate-500'
                      }`}
                    >
                      {done ? <CheckCircle2 className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
                    </div>
                    <span>{label}</span>
                  </div>
                )
              })}
            </div>

            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-emerald-400 to-amber-300 transition-all duration-700"
                style={{
                  width: `${Math.min(95, ((scanStage + 1) / visibleSteps.length) * 85 + 10)}%`,
                }}
              />
            </div>
          </div>
        </div>
      )}

      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        {result ? (
          <ResultsView data={result} onReset={handleReset} />
        ) : (
          <div className="animate-fade-up">
            {/* Compact Studio Header */}
            <div className="text-center max-w-2xl mx-auto mb-10">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3.5 py-1 text-xs font-semibold text-cyan-300 mb-4">
                <Sparkles className="h-3.5 w-3.5" />
                Analyzer Workspace
              </div>
              <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white">
                Upload resume &amp;{' '}
                <span className="bg-gradient-to-r from-cyan-300 via-emerald-300 to-amber-200 bg-clip-text text-transparent">
                  score your fit
                </span>
              </h1>
              <p className="mt-3 text-sm sm:text-base text-slate-400">
                Drop your PDF, DOCX, or TXT file on the left and paste your target job description on the right.
              </p>
            </div>

            {/* Dark Glass Upload Form */}
            <div className="relative">
              <div className="pointer-events-none absolute -inset-1 rounded-[2rem] bg-gradient-to-r from-cyan-500/20 via-emerald-500/15 to-amber-400/15 blur-2xl" />

              <form
                onSubmit={handleSubmit}
                className="relative glass-dark-strong rounded-[1.75rem] p-6 sm:p-9 shadow-2xl shadow-black/50 space-y-7"
              >
                {error && (
                  <div className="flex items-start gap-2.5 rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-200 animate-pop-in">
                    <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-rose-400" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-7">
                  {/* Left: Upload */}
                  <div className="flex flex-col">
                    <div className="flex items-center justify-between mb-3">
                      <label className="flex items-center gap-2.5 text-sm font-bold text-white">
                        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 to-emerald-400 text-xs font-black text-slate-950">
                          1
                        </span>
                        Upload Resume <span className="text-rose-400">*</span>
                      </label>
                      <a
                        href="/sample_resume.pdf"
                        download="sample_resume.pdf"
                        className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-[11px] font-semibold text-cyan-300 hover:bg-cyan-500/20 transition-colors"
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
                      className={`group relative flex-1 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition-all duration-300 cursor-pointer min-h-[245px] ${
                        dragActive
                          ? 'border-cyan-400 bg-cyan-500/10 scale-[1.01]'
                          : file
                            ? 'border-emerald-400/70 bg-emerald-500/10'
                            : 'border-white/15 bg-black/25 hover:border-cyan-400/50 hover:bg-white/5'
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
                          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 text-slate-950 shadow-lg shadow-emerald-500/25">
                            <FileText className="h-7 w-7" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-white break-all">{file.name}</p>
                            <p className="text-xs font-medium text-emerald-300 mt-0.5">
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
                            className="inline-flex items-center gap-1 rounded-full border border-rose-400/30 bg-rose-500/10 px-3 py-1 text-xs font-semibold text-rose-300 hover:bg-rose-500/20 transition-colors cursor-pointer"
                          >
                            <X className="h-3 w-3" />
                            Remove
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-3.5">
                          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 via-emerald-400 to-teal-500 text-slate-950 shadow-lg shadow-cyan-500/25 group-hover:scale-110 transition-transform animate-float-slow">
                            <UploadCloud className="h-7 w-7" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-100">
                              Drag &amp; drop your resume, or{' '}
                              <span className="text-cyan-300 underline decoration-cyan-400/50">
                                browse files
                              </span>
                            </p>
                            <p className="text-xs text-slate-400 mt-1">
                              PDF, DOCX, TXT or image · Up to 10 MB
                            </p>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="mt-4">
                      <label htmlFor="jobTitle" className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                        Target Role Title <span className="font-normal lowercase text-slate-500">(optional)</span>
                      </label>
                      <input
                        id="jobTitle"
                        type="text"
                        value={jobTitle}
                        onChange={(e) => setJobTitle(e.target.value)}
                        placeholder="e.g. Full-Stack Laravel & React Developer"
                        className="w-full rounded-xl border border-white/15 bg-black/35 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/25 transition-all"
                      />
                    </div>
                  </div>

                  {/* Right: Job Description */}
                  <div className="flex flex-col">
                    <div className="flex items-center justify-between mb-3">
                      <label htmlFor="jd" className="flex items-center gap-2.5 text-sm font-bold text-white">
                        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 text-xs font-black text-slate-950">
                          2
                        </span>
                        Paste Job Description <span className="text-rose-400">*</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setJobTitle('Full-Stack Software Engineer')
                          setJobDescription(SAMPLE_JD)
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-1 text-[11px] font-semibold text-amber-300 hover:bg-amber-500/20 transition-colors cursor-pointer"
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
                      className="flex-1 min-h-[310px] w-full resize-none rounded-2xl border border-white/15 bg-black/35 p-4 text-sm text-slate-100 leading-relaxed placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/25 transition-all"
                    />
                    <div className="mt-1.5 flex items-center justify-between text-xs text-slate-500">
                      <span>Include required skills &amp; experience for sharper scoring</span>
                      <span className="font-semibold text-slate-400">{jobDescription.length} chars</span>
                    </div>
                  </div>
                </div>

                {/* Bottom Controls */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-white/10 pt-6">
                  <label className="flex items-center gap-3.5 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 cursor-pointer select-none hover:border-cyan-400/35 transition-all">
                    <div className="relative">
                      <input
                        type="checkbox"
                        checked={useAi}
                        onChange={(e) => setUseAi(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="h-6 w-11 rounded-full bg-slate-700 peer-checked:bg-gradient-to-r peer-checked:from-cyan-400 peer-checked:to-emerald-400 transition-all" />
                      <div className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform peer-checked:translate-x-5" />
                    </div>
                    <div>
                      <span className="text-sm font-bold text-white flex items-center gap-1.5">
                        <Sparkles className="h-4 w-4 text-cyan-300" />
                        Gemini AI Feedback
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {useAi
                          ? 'Full rewrite, tips & interview prep enabled'
                          : 'Fast mode — instant ATS score & skills only'}
                      </span>
                    </div>
                  </label>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-shimmer animate-pulse-glow inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 via-emerald-400 to-teal-400 px-8 py-4 text-sm font-extrabold text-slate-950 hover:scale-[1.02] disabled:opacity-60 disabled:cursor-not-allowed transition-transform cursor-pointer"
                  >
                    <Zap className="h-4 w-4" />
                    Analyze Resume Now
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
