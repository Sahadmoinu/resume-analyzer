import { useState } from 'react'
import {
  AlertTriangle,
  Award,
  Briefcase,
  Check,
  CheckCircle2,
  ClipboardCopy,
  FileText,
  GraduationCap,
  HelpCircle,
  Lightbulb,
  Mail,
  Phone,
  Printer,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  XCircle,
} from 'lucide-react'
import ScoreRing from './ScoreRing'

const BREAKDOWN_META = [
  { key: 'skills', label: 'Skill Match', weight: '55%', bar: 'from-indigo-600 to-blue-500', pill: 'text-indigo-700 bg-indigo-50' },
  { key: 'keywords', label: 'Keyword Overlap', weight: '20%', bar: 'from-violet-600 to-fuchsia-500', pill: 'text-violet-700 bg-violet-50' },
  { key: 'experience', label: 'Experience Fit', weight: '15%', bar: 'from-cyan-500 to-sky-500', pill: 'text-cyan-700 bg-cyan-50' },
  { key: 'format', label: 'ATS & Format', weight: '10%', bar: 'from-emerald-500 to-teal-500', pill: 'text-emerald-700 bg-emerald-50' },
]

export default function ResultsView({ data, onReset }) {
  const [copiedSummary, setCopiedSummary] = useState(false)
  const [skillTab, setSkillTab] = useState('all')

  const analysis = data.analysis || data
  const jobTitle = data.job_title
  const filename = data.resume_filename || analysis.meta?.filename || 'resume'

  const score = analysis.score ?? 0
  const breakdown = analysis.score_breakdown || {}
  const skills = analysis.skills || {}
  const matched = skills.matched || []
  const missing = skills.missing || []
  const missingKeywords = analysis.missing_keywords || []
  const feedback = analysis.feedback || {}
  const sections = analysis.sections || {}
  const contact = analysis.contact || {}
  const experience = analysis.experience || {}
  const education = analysis.education || []
  const metrics = analysis.metrics || {}
  const meta = analysis.meta || {}

  const heroTheme =
    score >= 80
      ? {
          bg: 'from-emerald-50/90 via-white to-cyan-50/80',
          border: 'border-emerald-200/80',
          badge: 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-emerald-500/25',
        }
      : score >= 65
        ? {
            bg: 'from-indigo-50/90 via-white to-violet-50/80',
            border: 'border-indigo-200/80',
            badge: 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-indigo-500/25',
          }
        : score >= 45
          ? {
              bg: 'from-amber-50/90 via-white to-orange-50/70',
              border: 'border-amber-200/80',
              badge: 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-amber-500/25',
            }
          : {
              bg: 'from-rose-50/90 via-white to-pink-50/80',
              border: 'border-rose-200/80',
              badge: 'bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-rose-500/25',
            }

  const handleCopySummary = async () => {
    if (!feedback.suggested_summary) return
    await navigator.clipboard.writeText(feedback.suggested_summary)
    setCopiedSummary(true)
    setTimeout(() => setCopiedSummary(false), 2000)
  }

  const skillTabs = [
    { id: 'all', label: `All (${matched.length + missing.length})` },
    { id: 'matched', label: `Matched (${matched.length})` },
    { id: 'missing', label: `Missing (${missing.length})` },
    ...(missingKeywords.length ? [{ id: 'keywords', label: `Keywords (${missingKeywords.length})` }] : []),
  ]

  return (
    <div className="space-y-6">
      {/* Warnings Banner */}
      {meta.warnings?.length > 0 && (
        <div className="rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 p-4 text-sm text-amber-800 shadow-xs animate-fade-in">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0 text-amber-600" />
            <ul className="space-y-1">
              {meta.warnings.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Hero Score Summary */}
      <section
        className={`relative overflow-hidden rounded-3xl border ${heroTheme.border} bg-gradient-to-br ${heroTheme.bg} p-6 sm:p-8 shadow-xl shadow-indigo-900/5 animate-fade-in`}
      >
        <div className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-gradient-to-br from-violet-400/20 to-fuchsia-400/20 blur-3xl" />

        <div className="relative flex flex-col lg:flex-row lg:items-center gap-8">
          <div className="flex flex-col items-center shrink-0">
            <ScoreRing score={score} />
            <span
              className={`mt-3 inline-flex items-center gap-1.5 rounded-full px-4 py-1 text-xs font-bold shadow-md animate-pop-in ${heroTheme.badge}`}
            >
              <Sparkles className="h-3 w-3" />
              {analysis.match_label || 'Match Score'}
            </span>
          </div>

          <div className="flex-1 min-w-0 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500 mb-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 border border-slate-200 px-3 py-1 shadow-2xs">
                    <FileText className="h-3 w-3 text-indigo-500" />
                    {filename}
                  </span>
                  {meta.ai_used ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-100 to-fuchsia-100 border border-violet-200 px-3 py-1 text-violet-800">
                      <Sparkles className="h-3 w-3 text-fuchsia-600" />
                      Gemini · {meta.ai_model}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-slate-600">
                      ATS Heuristic Feedback
                    </span>
                  )}
                  {meta.processing_ms && (
                    <span className="rounded-full bg-white/80 px-2.5 py-1 text-slate-400">
                      {(meta.processing_ms / 1000).toFixed(1)}s
                    </span>
                  )}
                </div>
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
                  {jobTitle || 'Resume Match Report'}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2 no-print">
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white/90 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-violet-50 hover:text-violet-700 hover:border-violet-200 transition-all cursor-pointer"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print
                </button>
                {onReset && (
                  <button
                    onClick={onReset}
                    className="btn-shimmer inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-indigo-500/25 hover:-translate-y-0.5 transition-all cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    New Scan
                  </button>
                )}
              </div>
            </div>

            {feedback.summary && (
              <p className="text-sm sm:text-[15px] leading-relaxed text-slate-700">
                {feedback.summary}
              </p>
            )}

            {/* Quick Colorful Stat Tiles */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
              {[
                { label: 'Matched Skills', val: matched.length, cls: 'from-emerald-500 to-teal-500', bg: 'bg-white/85 border-emerald-200/80' },
                { label: 'Missing Skills', val: missing.length, cls: 'from-rose-500 to-pink-500', bg: 'bg-white/85 border-rose-200/80' },
                {
                  label: 'Experience',
                  val: experience.resume_years != null ? `${experience.resume_years}y` : 'N/A',
                  sub: experience.jd_required_years != null ? `/ ${experience.jd_required_years}y req` : null,
                  cls: 'from-sky-500 to-indigo-500',
                  bg: 'bg-white/85 border-sky-200/80',
                },
                { label: 'Quantified Wins', val: metrics.quantified_achievements ?? 0, cls: 'from-violet-600 to-fuchsia-500', bg: 'bg-white/85 border-violet-200/80' },
              ].map((stat, i) => (
                <div
                  key={stat.label}
                  className={`rounded-2xl border ${stat.bg} p-3.5 shadow-2xs card-lift animate-pop-in`}
                  style={{ animationDelay: `${120 + i * 70}ms` }}
                >
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {stat.label}
                  </div>
                  <div className="mt-1 flex items-baseline gap-1">
                    <span className={`text-2xl font-black bg-gradient-to-r ${stat.cls} bg-clip-text text-transparent`}>
                      {stat.val}
                    </span>
                    {stat.sub && <span className="text-[11px] font-semibold text-slate-400">{stat.sub}</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Gradient Breakdown Bars */}
        <div className="relative mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 border-t border-slate-200/60 pt-6">
          {BREAKDOWN_META.map(({ key, label, weight, bar, pill }, i) => {
            const val = breakdown[key] ?? 0
            return (
              <div key={key} className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-700">
                    {label} <span className="font-normal text-slate-400">({weight})</span>
                  </span>
                  <span className={`rounded-full px-2 py-0.5 font-extrabold ${pill}`}>{val}%</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-white/90 border border-slate-200/60 overflow-hidden shadow-inner">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${bar} bar-fill`}
                    style={{
                      width: `${Math.min(100, Math.max(0, val))}%`,
                      animationDelay: `${220 + i * 100}ms`,
                    }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Interactive Skills Panel */}
      <section className="glass-panel rounded-3xl border border-white/80 p-6 sm:p-7 shadow-lg shadow-slate-200/60 animate-fade-in delay-1">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div>
            <h3 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
              <Target className="h-5 w-5 text-indigo-600" />
              Skills & Keyword Matrix
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Compare your detected skills against the job description requirements.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 rounded-2xl bg-slate-100/80 p-1">
            {skillTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSkillTab(tab.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                  skillTab === tab.id
                    ? 'bg-white text-indigo-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {(skillTab === 'all' || skillTab === 'matched') && (
            <div className={`rounded-2xl border border-emerald-200/70 bg-gradient-to-br from-emerald-50/70 via-white to-teal-50/50 p-5 ${skillTab === 'matched' ? 'lg:col-span-2' : ''}`}>
              <h4 className="flex items-center gap-2 text-sm font-extrabold text-emerald-800 mb-3">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                Matched Skills ({matched.length})
              </h4>
              {matched.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {matched.map((s, i) => (
                    <span
                      key={`${s.name}-${i}`}
                      title={s.category}
                      className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 px-3 py-1 text-xs font-bold text-white shadow-sm shadow-emerald-500/20 animate-pop-in"
                      style={{ animationDelay: `${Math.min(i * 35, 350)}ms` }}
                    >
                      <Check className="h-3 w-3" />
                      {s.name}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500">No overlapping skills detected.</p>
              )}
            </div>
          )}

          {(skillTab === 'all' || skillTab === 'missing') && (
            <div className={`rounded-2xl border border-rose-200/70 bg-gradient-to-br from-rose-50/70 via-white to-pink-50/50 p-5 ${skillTab === 'missing' ? 'lg:col-span-2' : ''}`}>
              <h4 className="flex items-center gap-2 text-sm font-extrabold text-rose-800 mb-3">
                <XCircle className="h-4 w-4 text-rose-500" />
                Missing Skills ({missing.length})
              </h4>
              {missing.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {missing.map((s, i) => (
                    <span
                      key={`${s.name}-${i}`}
                      title={s.category}
                      className="inline-flex items-center gap-1.5 rounded-full border border-rose-300 bg-gradient-to-r from-rose-100 to-pink-100 px-3 py-1 text-xs font-bold text-rose-800 animate-pop-in"
                      style={{ animationDelay: `${Math.min(i * 35, 350)}ms` }}
                    >
                      {s.name}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-sm font-semibold text-emerald-700">
                  Awesome! Zero missing skills detected from the job description.
                </p>
              )}
            </div>
          )}

          {(skillTab === 'all' || skillTab === 'keywords') && missingKeywords.length > 0 && (
            <div className="lg:col-span-2 rounded-2xl border border-amber-200/70 bg-gradient-to-r from-amber-50/70 via-white to-orange-50/50 p-5">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-amber-800 mb-2.5">
                Other Missing Job Description Keywords ({missingKeywords.length})
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {missingKeywords.map((kw, i) => (
                  <span
                    key={`${kw}-${i}`}
                    className="rounded-lg bg-amber-100/80 border border-amber-200 px-2.5 py-1 text-xs font-semibold text-amber-900"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Suggested Summary Hero Card */}
      {feedback.suggested_summary && (
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 animate-gradient-bg p-6 sm:p-8 text-white shadow-xl shadow-violet-500/25 animate-fade-in delay-2">
          <div className="pointer-events-none absolute -bottom-16 -right-16 h-52 w-52 rounded-full bg-white/10 blur-2xl" />
          <div className="relative flex flex-wrap items-center justify-between gap-4 mb-3">
            <h3 className="flex items-center gap-2 text-lg font-extrabold">
              <Sparkles className="h-5 w-5 text-amber-300" />
              Tailored Resume Summary (AI Rewrite)
            </h3>
            <button
              onClick={handleCopySummary}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/20 backdrop-blur-sm border border-white/30 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-white/30 transition-all cursor-pointer no-print"
            >
              {copiedSummary ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <ClipboardCopy className="h-3.5 w-3.5" />}
              {copiedSummary ? 'Copied!' : 'Copy Summary'}
            </button>
          </div>
          <p className="relative text-sm sm:text-base leading-relaxed text-white/95 font-medium italic">
            "{feedback.suggested_summary}"
          </p>
        </section>
      )}

      {/* Improvements + Strengths + Gaps */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-in delay-3">
        <div className="rounded-3xl border border-indigo-200/70 bg-gradient-to-b from-indigo-50/70 via-white to-white p-6 shadow-md card-lift">
          <h3 className="flex items-center gap-2.5 text-base font-extrabold text-slate-900 mb-4">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm">
              <TrendingUp className="h-4 w-4" />
            </span>
            Recommended Improvements
          </h3>
          <ul className="space-y-3">
            {(feedback.improvements || []).map((item, i) => (
              <li
                key={i}
                className="flex items-start gap-3 rounded-2xl bg-white border border-indigo-100 p-3.5 text-sm text-slate-700 shadow-2xs"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-fuchsia-500 text-xs font-black text-white mt-0.5">
                  {i + 1}
                </span>
                <span className="leading-relaxed">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-6">
          {feedback.strengths?.length > 0 && (
            <div className="rounded-3xl border border-emerald-200/70 bg-gradient-to-b from-emerald-50/70 via-white to-white p-6 shadow-md card-lift">
              <h3 className="flex items-center gap-2.5 text-base font-extrabold text-slate-900 mb-3.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white shadow-sm">
                  <Award className="h-4 w-4" />
                </span>
                Key Strengths
              </h3>
              <ul className="space-y-2.5">
                {feedback.strengths.map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {feedback.missing_skills_guidance?.length > 0 && (
            <div className="rounded-3xl border border-amber-200/70 bg-gradient-to-b from-amber-50/70 via-white to-white p-6 shadow-md card-lift">
              <h3 className="flex items-center gap-2.5 text-base font-extrabold text-slate-900 mb-3.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-sm">
                  <Lightbulb className="h-4 w-4" />
                </span>
                How to Close Skill Gaps
              </h3>
              <ul className="space-y-2.5">
                {feedback.missing_skills_guidance.map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <span className="mt-1.5 h-2 w-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 shrink-0" />
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      {/* Bottom 3-Column Bento: Interview + ATS + Profile Check */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in delay-4">
        {feedback.interview_questions?.length > 0 && (
          <div className="rounded-3xl border border-sky-200/70 bg-gradient-to-b from-sky-50/70 via-white to-white p-6 shadow-md card-lift">
            <h3 className="flex items-center gap-2 text-sm font-extrabold text-slate-900 mb-3.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-sky-500 to-blue-600 text-white">
                <HelpCircle className="h-4 w-4" />
              </span>
              Likely Interview Questions
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-700">
              {feedback.interview_questions.map((q, i) => (
                <li key={i} className="rounded-xl bg-white border border-sky-100 p-3 leading-snug shadow-2xs">
                  {q}
                </li>
              ))}
            </ul>
          </div>
        )}

        {feedback.ats_tips?.length > 0 && (
          <div className="rounded-3xl border border-teal-200/70 bg-gradient-to-b from-teal-50/70 via-white to-white p-6 shadow-md card-lift">
            <h3 className="flex items-center gap-2 text-sm font-extrabold text-slate-900 mb-3.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-teal-500 to-emerald-600 text-white">
                <ShieldCheck className="h-4 w-4" />
              </span>
              ATS Optimization Tips
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-700">
              {feedback.ats_tips.map((tip, i) => (
                <li key={i} className="flex items-start gap-2.5 rounded-xl bg-white border border-teal-100 p-3 shadow-2xs">
                  <span className="mt-1.5 h-2 w-2 rounded-full bg-teal-500 shrink-0" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="rounded-3xl border border-violet-200/70 bg-gradient-to-b from-violet-50/60 via-white to-white p-6 shadow-md card-lift space-y-4">
          <h3 className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-600 text-white">
              <Briefcase className="h-4 w-4" />
            </span>
            Extracted Profile Check
          </h3>

          <div className="grid grid-cols-2 gap-2">
            {Object.entries(sections).map(([name, found]) => (
              <div
                key={name}
                className={`flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-bold capitalize ${
                  found
                    ? 'bg-emerald-50 border border-emerald-200/80 text-emerald-700'
                    : 'bg-slate-100 border border-slate-200/60 text-slate-400'
                }`}
              >
                {found ? (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                ) : (
                  <XCircle className="h-3.5 w-3.5 shrink-0" />
                )}
                {name}
              </div>
            ))}
          </div>

          <div className="space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-600">
            {contact.email && (
              <div className="flex items-center gap-2 truncate">
                <Mail className="h-3.5 w-3.5 text-indigo-400 shrink-0" />
                <span className="truncate font-medium">{contact.email}</span>
              </div>
            )}
            {contact.phone && (
              <div className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-indigo-400 shrink-0" />
                <span className="font-medium">{contact.phone}</span>
              </div>
            )}
            {education.length > 0 && (
              <div className="flex items-start gap-2">
                <GraduationCap className="h-3.5 w-3.5 text-indigo-400 shrink-0 mt-0.5" />
                <span className="font-medium">{education.join(', ')}</span>
              </div>
            )}
            <div className="text-[11px] text-slate-400 pt-1">
              {metrics.word_count ?? 0} words · {meta.extraction_method || 'parser'}
              {meta.ocr_used ? ' (OCR)' : ''}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
