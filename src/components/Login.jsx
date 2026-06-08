import { useState } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Logo from './Logo'

const BACKEND_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'
const API = `${BACKEND_URL}/api/auth`

export default function Login() {
  const navigate  = useNavigate()
  const location  = useLocation()
  const { login } = useAuth()
  const from      = location.state?.from?.pathname || '/dashboard'

  // Detect coming from registration
  const justRegistered = location.state?.registered === true
  const prefillEmail   = location.state?.email || ''

  const [form, setForm]       = useState({ email: prefillEmail, password: '' })
  const [showPw, setShowPw]   = useState(false)
  const [errors, setErrors]   = useState({})
  const [apiError, setApiError] = useState('')
  const [loading, setLoading] = useState(false)

  function handleChange(e) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
    setErrors(prev => ({ ...prev, [e.target.name]: '' }))
    setApiError('')
  }

  function validate() {
    const errs = {}
    if (!form.email.trim())    errs.email    = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
                               errs.email    = 'Enter a valid email'
    if (!form.password)        errs.password = 'Password is required'
    return errs
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }

    setLoading(true)
    setApiError('')

    try {
      const res  = await fetch(`${API}/login`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(form),
      })
      const data = await res.json()

      if (!res.ok) {
        setApiError(data.message || 'Login failed')
        return
      }

      // Store token and user via context
      login(data.token, data.user)
      navigate(from, { replace: true })
    } catch {
      setApiError('Unable to reach the server. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#f5f0e8] flex items-center justify-center p-6">
      <div className="w-full max-w-3xl bg-white rounded-2xl shadow-xl overflow-hidden flex">

        {/* ── Left panel — form ── */}
        <div className="flex-1 p-10 flex flex-col">
          {/* Logo */}
          <div className="mb-8">
            <Link to="/" className="text-left inline-block">
              <Logo full size={28} />
              <p className="text-xs text-gray-400 mt-1.5">Your sanctuary for focused collaboration.</p>
            </Link>
          </div>

          {/* Heading */}
          <div className="mb-7">
            <h1 className="text-2xl font-extrabold text-[#1a1a2e]">Welcome Back</h1>
            <p className="text-sm text-gray-400 mt-1">
              Please enter your details to continue your deep work session.
            </p>
          </div>

          {/* Registration success banner */}
          {justRegistered && (
            <div className="mb-4 px-4 py-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700 flex items-center gap-2">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
              Account created successfully! Sign in to continue.
            </div>
          )}

          {/* API-level error */}
          {apiError && (
            <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600 flex items-center gap-2">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              {apiError}
            </div>
          )}

          {/* Form */}
          <form className="flex flex-col gap-5" onSubmit={handleSubmit} noValidate>

            {/* Email */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-[#1a1a2e]">Email Address</label>
              <div className={`flex items-center gap-2.5 border rounded-lg px-3 py-2.5 bg-gray-50 transition-all focus-within:ring-1 ${errors.email ? 'border-red-400 focus-within:border-red-400 focus-within:ring-red-200' : 'border-gray-200 focus-within:border-[#2a9d8f] focus-within:ring-[#2a9d8f]'}`}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                  <polyline points="22,6 12,13 2,6"/>
                </svg>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="scholar@studysphere.edu"
                  className="flex-1 bg-transparent text-sm text-gray-700 placeholder-gray-400 outline-none"
                  autoComplete="email"
                />
              </div>
              {errors.email && <p className="text-xs text-red-500 mt-0.5">{errors.email}</p>}
            </div>

            {/* Password */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-[#1a1a2e]">Password</label>
              <div className={`flex items-center gap-2.5 border rounded-lg px-3 py-2.5 bg-gray-50 transition-all focus-within:ring-1 ${errors.password ? 'border-red-400 focus-within:border-red-400 focus-within:ring-red-200' : 'border-gray-200 focus-within:border-[#2a9d8f] focus-within:ring-[#2a9d8f]'}`}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
                <input
                  type={showPw ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="flex-1 bg-transparent text-sm text-gray-700 placeholder-gray-400 outline-none"
                  autoComplete="current-password"
                />
                <button type="button" onClick={() => setShowPw(p => !p)} className="text-gray-400 hover:text-gray-600 transition-colors" aria-label="Toggle password visibility">
                  <EyeIcon open={showPw} />
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-500 mt-0.5">{errors.password}</p>}
            </div>

            {/* Forgot password */}
            <div className="flex justify-end -mt-2">
              <a href="#" className="text-xs text-[#2a9d8f] font-medium hover:underline">
                Forgot password?
              </a>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#1a3a35] text-white font-semibold text-sm py-3 rounded-lg flex items-center justify-center gap-2 hover:bg-[#2a9d8f] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
                  </svg>
                  Signing in…
                </>
              ) : (
                <>
                  Sign In
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12"/>
                    <polyline points="12 5 19 12 12 19"/>
                  </svg>
                </>
              )}
            </button>
          </form>

          {/* Sign up link */}
          <p className="text-center text-xs text-gray-400 mt-6">
            New to StudySphere?{' '}
            <Link to="/register" className="text-[#2a9d8f] font-semibold hover:underline">
              Create Account
            </Link>
          </p>

          {/* Footer links */}
          <div className="flex justify-center gap-5 mt-5">
            {['Help Center', 'Privacy Policy', 'Terms of Service'].map(l => (
              <a key={l} href="#" className="text-[0.68rem] text-gray-300 hover:text-gray-500 transition-colors">{l}</a>
            ))}
          </div>
        </div>

        {/* ── Right panel ── */}
        <div className="w-80 bg-[#0d6e63] relative overflow-hidden flex flex-col justify-end p-8">
          <div className="absolute top-8 right-8 w-24 h-24 rounded-full border-2 border-white/20" />
          <div className="absolute top-16 right-16 w-10 h-10 rounded-full border border-white/15" />

          {/* Phone mockup */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[60%] w-44">
            <div className="bg-[#0a5a50]/80 backdrop-blur rounded-2xl border border-white/20 overflow-hidden shadow-2xl">
              <div className="flex items-center justify-between px-3 py-2 bg-black/20">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="15 18 9 12 15 6"/>
                </svg>
                <div className="flex gap-1">
                  {[0,1,2].map(i => <div key={i} className="w-1 h-1 rounded-full bg-white/60" />)}
                </div>
              </div>
              <div className="p-3 flex flex-col gap-2">
                <div className="h-2 bg-white/20 rounded w-3/4" />
                <div className="h-2 bg-white/20 rounded w-1/2" />
                <div className="bg-[#2a9d8f]/60 rounded-lg p-2 mt-1">
                  <div className="h-1.5 bg-white/40 rounded w-full mb-1.5" />
                  <div className="h-1.5 bg-white/40 rounded w-2/3" />
                </div>
                <div className="h-1.5 bg-white/15 rounded w-full" />
                <div className="h-1.5 bg-white/15 rounded w-4/5" />
              </div>
            </div>
          </div>

          {/* Quote */}
          <div className="relative z-10">
            <span className="text-4xl font-serif text-[#2a9d8f] leading-none">"</span>
            <blockquote className="text-white text-base font-semibold italic leading-snug mt-1">
              "The capacity to learn is a gift; the ability to learn is a skill; the willingness to learn is a choice."
            </blockquote>
            <p className="text-[#7aada8] text-[0.65rem] font-semibold tracking-widest uppercase mt-3">— Brian Herbert</p>
            <div className="flex gap-1.5 mt-5">
              <div className="w-5 h-1 rounded-full bg-[#2a9d8f]" />
              <div className="w-1.5 h-1 rounded-full bg-white/30" />
              <div className="w-1.5 h-1 rounded-full bg-white/30" />
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}

function EyeIcon({ open }) {
  return open ? (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
      <line x1="1" y1="1" x2="23" y2="23"/>
    </svg>
  ) : (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>
  )
}
