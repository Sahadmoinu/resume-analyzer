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

const BREAKDOWN_META = (semanticUsed) => [
  { key: 'skills', label: 'Skill Match', weight: semanticUsed ? '50%' : '55%', bar: 'from-cyan-400 to-emerald-400', pill: 'text-cyan-300 bg-cyan-500/15 border-cyan-400/25' },
  { key: 'keywords', label: semanticUsed ? 'Semantic Match' : 'Keyword Overlap', weight: semanticUsed ? '25%' : '20%', bar: 'from-sky-400 to-indigo-400', pill: 'text-sky-300 bg-sky-500/15 border-sky-400/25' },
  { key: 'experience', label: 'Experience Fit', weight: '15%', bar: 'from-amber-400 to-orange-400', pill: 'text-amber-300 bg-amber-500/15 border-amber-400/25' },
  { key: 'format', label: 'ATS & Format', weight: '10%', bar: 'from-emerald-400 to-teal-400', pill: 'text-emerald-300 bg-emerald-500/15 border-emerald-400/25' },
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

  const badgeClass =
    score >= 80
      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35'
      : score >= 65
        ? 'bg-cyan-500/15 text-cyan-300 border-cyan-400/35'
        : score >= 45
          ? 'bg-amber-500/15 text-amber-300 border-amber-400/35'
          : 'bg-rose-500/15 text-rose-300 border-rose-400/35'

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
    <div className="space-y-6 pb-8">
      {/* Warnings Banner */}
      {meta.warnings?.length > 0 && (
        <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 p-4 text-sm text-amber-200 animate-fade-up">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0 text-amber-400" />
            <ul className="space-y-1">
              {meta.warnings.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Hero Score Card */}
      <section className="relative overflow-hidden glass-dark-strong rounded-[2rem] p-6 sm:p-9 shadow-2xl shadow-black/40 animate-fade-up">
        <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-cyan-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl" />

        <div className="relative flex flex-col lg:flex-row lg:items-center gap-9">
          <div className="flex flex-col items-center shrink-0">
            <ScoreRing score={score} />
            <span
              className={`mt-4 inline-flex items-center gap-1.5 rounded-full border px-4 py-1 text-xs font-bold animate-pop-in ${badgeClass}`}
            >
              <Sparkles className="h-3 w-3" />
              {analysis.match_label || 'Match Score'}
            </span>
          </div>

          <div className="flex-1 min-w-0 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold mb-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-slate-200">
                    <FileText className="h-3 w-3 text-cyan-300" />
                    {filename}
                  </span>
                  {meta.ai_used ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/15 border border-cyan-400/30 px-3 py-1 text-cyan-300">
                      <Sparkles className="h-3 w-3" />
                      Gemini · {meta.ai_model}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-slate-400">
                      ATS Heuristic Feedback
                    </span>
                  )}
                  {meta.detected_industry && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-400/30 px-3 py-1 text-amber-300">
                      {meta.detected_industry}
                    </span>
                  )}
                  {meta.semantic_used && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-3 py-1 text-emerald-300">
                      Semantic Vector AI
                    </span>
                  )}
                  {meta.processing_ms && (
                    <span className="rounded-full bg-white/5 px-2.5 py-1 text-slate-400">
                      {(meta.processing_ms / 1000).toFixed(1)}s
                    </span>
                  )}
                </div>
                <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-white">
                  {jobTitle || 'Resume Match Report'}
                </h2>
              </div>

              <div className="flex items-center gap-2 no-print">
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print / PDF
                </button>
                {onReset && (
                  <button
                    onClick={onReset}
                    className="btn-shimmer inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-4 py-2 text-xs font-extrabold text-slate-950 hover:scale-105 transition-transform cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    New Scan
                  </button>
                )}
              </div>
            </div>

            {feedback.summary && (
              <p className="text-sm sm:text-[15px] leading-relaxed text-slate-300">
                {feedback.summary}
              </p>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Matched Skills', val: matched.length, color: 'text-emerald-300' },
                { label: 'Missing Skills', val: missing.length, color: 'text-rose-300' },
                {
                  label: 'Experience',
                  val: experience.resume_years != null ? `${experience.resume_years}y` : 'N/A',
                  sub: experience.jd_required_years != null ? `/ ${experience.jd_required_years}y req` : null,
                  color: 'text-cyan-300',
                },
                { label: 'Quantified Wins', val: metrics.quantified_achievements ?? 0, color: 'text-amber-300' },
              ].map((stat, i) => (
                <div
                  key={stat.label}
                  className="rounded-2xl bg-black/35 border border-white/10 p-3.5 animate-pop-in"
                  style={{ animationDelay: `${100 + i * 65}ms` }}
                >
                  <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
                    {stat.label}
                  </div>
                  <div className="mt-1 flex items-baseline gap-1">
                    <span className={`font-display text-2xl font-bold ${stat.color}`}>
                      {stat.val}
                    </span>
                    {stat.sub && <span className="text-[11px] text-slate-400">{stat.sub}</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Breakdown Bars */}
        <div className="relative mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 border-t border-white/10 pt-6">
          {BREAKDOWN_META(Boolean(meta.semantic_used)).map(({ key, label, weight, bar, pill }, i) => {
            const val = breakdown[key] ?? 0
            return (
              <div key={key} className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-200">
                    {label} <span className="text-slate-500 font-normal">({weight})</span>
                  </span>
                  <span className={`rounded-full border px-2 py-0.5 font-bold ${pill}`}>{val}%</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-white/10 overflow-hidden">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${bar} bar-fill`}
                    style={{
                      width: `${Math.min(100, Math.max(0, val))}%`,
                      animationDelay: `${200 + i * 90}ms`,
                    }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Interactive Skills Matrix */}
      <section className="glass-dark rounded-3xl p-6 sm:p-7 animate-fade-up delay-1">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div>
            <h3 className="font-display flex items-center gap-2 text-lg font-bold text-white">
              <Target className="h-5 w-5 text-cyan-400" />
              Skills &amp; Keyword Matrix
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Filter matched skills, missing job requirements, and extra JD keywords.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 rounded-2xl bg-black/40 border border-white/10 p-1">
            {skillTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSkillTab(tab.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                  skillTab === tab.id
                    ? 'bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {(skillTab === 'all' || skillTab === 'matched') && (
            <div className={`rounded-2xl border border-emerald-400/20 bg-emerald-500/5 p-5 ${skillTab === 'matched' ? 'lg:col-span-2' : ''}`}>
              <h4 className="flex items-center gap-2 text-sm font-bold text-emerald-300 mb-3">
                <CheckCircle2 className="h-4 w-4" />
                Matched Skills ({matched.length})
              </h4>
              {matched.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {matched.map((s, i) => (
                    <span
                      key={`${s.name}-${i}`}
                      title={s.category}
                      className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-3 py-1 text-xs font-semibold text-emerald-200 animate-pop-in"
                      style={{ animationDelay: `${Math.min(i * 35, 350)}ms` }}
                    >
                      <Check className="h-3 w-3 text-emerald-400" />
                      {s.name}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-400">No overlapping skills detected.</p>
              )}
            </div>
          )}

          {(skillTab === 'all' || skillTab === 'missing') && (
            <div className={`rounded-2xl border border-rose-400/20 bg-rose-500/5 p-5 ${skillTab === 'missing' ? 'lg:col-span-2' : ''}`}>
              <h4 className="flex items-center gap-2 text-sm font-bold text-rose-300 mb-3">
                <XCircle className="h-4 w-4" />
                Missing Skills ({missing.length})
              </h4>
              {missing.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {missing.map((s, i) => (
                    <span
                      key={`${s.name}-${i}`}
                      title={s.category}
                      className="inline-flex items-center rounded-full bg-rose-500/15 border border-rose-400/30 px-3 py-1 text-xs font-semibold text-rose-200 animate-pop-in"
                      style={{ animationDelay: `${Math.min(i * 35, 350)}ms` }}
                    >
                      {s.name}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-sm font-semibold text-emerald-300">
                  Zero missing skills detected from the job description.
                </p>
              )}
            </div>
          )}

          {(skillTab === 'all' || skillTab === 'keywords') && missingKeywords.length > 0 && (
            <div className="lg:col-span-2 rounded-2xl border border-amber-400/20 bg-amber-500/5 p-5">
              <h4 className="text-xs font-bold uppercase tracking-widest text-amber-300 mb-2.5">
                Other Missing JD Keywords ({missingKeywords.length})
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {missingKeywords.map((kw, i) => (
                  <span
                    key={`${kw}-${i}`}
                    className="rounded-lg bg-amber-500/10 border border-amber-400/25 px-2.5 py-1 text-xs font-semibold text-amber-200"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* AI Tailored Summary */}
      {feedback.suggested_summary && (
        <section className="relative overflow-hidden rounded-3xl border border-cyan-400/30 bg-gradient-to-r from-cyan-500/15 via-emerald-500/15 to-amber-400/10 p-6 sm:p-8 animate-fade-up delay-2">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
            <h3 className="font-display flex items-center gap-2 text-lg font-bold text-white">
              <Sparkles className="h-5 w-5 text-amber-300" />
              Tailored Resume Summary (Gemini Rewrite)
            </h3>
            <button
              onClick={handleCopySummary}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-black/30 px-3.5 py-1.5 text-xs font-bold text-cyan-200 hover:bg-black/50 transition-colors cursor-pointer no-print"
            >
              {copiedSummary ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <ClipboardCopy className="h-3.5 w-3.5" />}
              {copiedSummary ? 'Copied!' : 'Copy Summary'}
            </button>
          </div>
          <p className="text-sm sm:text-base leading-relaxed text-slate-100 italic">
            &ldquo;{feedback.suggested_summary}&rdquo;
          </p>
        </section>
      )}

      {/* Improvements + Strengths + Gaps */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-up delay-3">
        <div className="glass-dark card-hover-dark rounded-3xl p-6">
          <h3 className="font-display flex items-center gap-2.5 text-base font-bold text-white mb-4">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-sky-500 text-slate-950">
              <TrendingUp className="h-4 w-4" />
            </span>
            Recommended Improvements
          </h3>
          <ul className="space-y-3">
            {(feedback.improvements || []).map((item, i) => (
              <li
                key={i}
                className="flex items-start gap-3 rounded-2xl bg-black/30 border border-white/10 p-3.5 text-sm text-slate-200"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 to-emerald-400 text-xs font-black text-slate-950 mt-0.5">
                  {i + 1}
                </span>
                <span className="leading-relaxed">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-6">
          {feedback.strengths?.length > 0 && (
            <div className="glass-dark card-hover-dark rounded-3xl p-6">
              <h3 className="font-display flex items-center gap-2.5 text-base font-bold text-white mb-3.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 text-slate-950">
                  <Award className="h-4 w-4" />
                </span>
                Key Strengths
              </h3>
              <ul className="space-y-2.5">
                {feedback.strengths.map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-slate-200">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {feedback.missing_skills_guidance?.length > 0 && (
            <div className="glass-dark card-hover-dark rounded-3xl p-6">
              <h3 className="font-display flex items-center gap-2.5 text-base font-bold text-white mb-3.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950">
                  <Lightbulb className="h-4 w-4" />
                </span>
                How to Close Skill Gaps
              </h3>
              <ul className="space-y-2.5">
                {feedback.missing_skills_guidance.map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-slate-200">
                    <span className="mt-1.5 h-2 w-2 rounded-full bg-amber-400 shrink-0" />
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      {/* Bottom 3-Column Bento */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-up delay-4">
        {feedback.interview_questions?.length > 0 && (
          <div className="glass-dark card-hover-dark rounded-3xl p-6">
            <h3 className="font-display flex items-center gap-2 text-sm font-bold text-white mb-3.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-sky-400 to-indigo-500 text-slate-950">
                <HelpCircle className="h-4 w-4" />
              </span>
              Likely Interview Questions
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-200">
              {feedback.interview_questions.map((q, i) => (
                <li key={i} className="rounded-xl bg-black/30 border border-white/10 p-3 leading-snug">
                  {q}
                </li>
              ))}
            </ul>
          </div>
        )}

        {feedback.ats_tips?.length > 0 && (
          <div className="glass-dark card-hover-dark rounded-3xl p-6">
            <h3 className="font-display flex items-center gap-2 text-sm font-bold text-white mb-3.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-teal-400 to-cyan-500 text-slate-950">
                <ShieldCheck className="h-4 w-4" />
              </span>
              ATS Optimization Tips
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-200">
              {feedback.ats_tips.map((tip, i) => (
                <li key={i} className="flex items-start gap-2.5 rounded-xl bg-black/30 border border-white/10 p-3">
                  <span className="mt-1.5 h-2 w-2 rounded-full bg-teal-400 shrink-0" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="glass-dark card-hover-dark rounded-3xl p-6 space-y-4">
          <h3 className="font-display flex items-center gap-2 text-sm font-bold text-white">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-rose-400 to-pink-500 text-slate-950">
              <Briefcase className="h-4 w-4" />
            </span>
            Extracted Profile Check
          </h3>

          <div className="grid grid-cols-2 gap-2">
            {Object.entries(sections).map(([name, found]) => (
              <div
                key={name}
                className={`flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold capitalize ${
                  found
                    ? 'bg-emerald-500/15 border border-emerald-400/25 text-emerald-300'
                    : 'bg-white/5 border border-white/10 text-slate-500'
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

          <div className="space-y-1.5 border-t border-white/10 pt-3 text-xs text-slate-300">
            {contact.email && (
              <div className="flex items-center gap-2 truncate">
                <Mail className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                <span className="truncate">{contact.email}</span>
              </div>
            )}
            {contact.phone && (
              <div className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                <span>{contact.phone}</span>
              </div>
            )}
            {education.length > 0 && (
              <div className="flex items-start gap-2">
                <GraduationCap className="h-3.5 w-3.5 text-cyan-400 shrink-0 mt-0.5" />
                <span>{education.join(', ')}</span>
              </div>
            )}
            <div className="text-[11px] text-slate-500 pt-1">
              {metrics.word_count ?? 0} words · {meta.extraction_method || 'parser'}
              {meta.ocr_used ? ' (OCR)' : ''}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
