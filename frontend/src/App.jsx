import { useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import LandingPage from './pages/LandingPage'
import AnalyzerPage from './pages/AnalyzerPage'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])
  return null
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <div className="relative min-h-screen flex flex-col bg-[#050810] text-slate-100">
        <Navbar />
        <div className="flex-1">
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/analyzer" element={<AnalyzerPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
        <footer className="relative border-t border-white/10 bg-[#04060d]/90 backdrop-blur-md py-6 text-center text-xs text-slate-500">
          <span className="font-display font-bold text-slate-200">
            Resume<span className="text-cyan-400">IQ</span>
          </span>{' '}
          · Crafted with React, FastAPI &amp; Google Gemini 2.5 Flash · Stateless &amp; Free
        </footer>
      </div>
    </BrowserRouter>
  )
}
