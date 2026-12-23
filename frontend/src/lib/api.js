import axios from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  headers: {
    Accept: 'application/json',
  },
  timeout: 120000,
})

export async function fetchHealth() {
  const { data } = await api.get('/health', { timeout: 6000 })
  return data
}

export async function analyzeResume({ file, jobTitle, jobDescription, useAi = true }) {
  const formData = new FormData()
  formData.append('resume', file)
  if (jobTitle) formData.append('job_title', jobTitle)
  formData.append('job_description', jobDescription)
  formData.append('use_ai', useAi ? 'true' : 'false')

  const { data } = await api.post('/analyze', formData)
  // Support both Laravel wrapper ({ analysis }) and direct FastAPI response
  if (data && data.analysis) return data
  return {
    job_title: jobTitle || null,
    resume_filename: file?.name || data?.meta?.filename || 'resume',
    analysis: data,
  }
}

export function extractErrorMessage(err) {
  const resp = err?.response?.data
  if (resp?.errors) {
    const first = Object.values(resp.errors).flat()[0]
    if (first) return String(first)
  }
  if (resp?.message) return String(resp.message)
  if (resp?.detail) return String(resp.detail)
  return err?.message || 'Something went wrong. Please try again.'
}
