import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Logo from './Logo'

const BACKEND_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'
const API = `${BACKEND_URL}/api/auth`

export default function Register() {
  const navigate  = useNavigate()

  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' })
  const [showPw, setShowPw]         = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [errors, setErrors]         = useState({})
  const [apiError, setApiError]     = useState('')
  const [loading, setLoading]       = useState(false)

  function handleChange(e) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
    setErrors(prev => ({ ...prev, [e.target.name]: '' }))
    setApiError('')
  }

  function validate() {
    const errs = {}
    if (!form.name.trim())
      errs.name = 'Name is required'
    else if (form.name.trim().length < 2)
      errs.name = 'Name must be at least 2 characters'

    if (!form.email.trim())
      errs.email = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      errs.email = 'Enter a valid email address'

    if (!form.password)
      errs.password = 'Password is required'
    else if (form.password.length < 8)
      errs.password = 'Password must be at least 8 characters'
    else if (!/[A-Z]/.test(form.password))
      errs.password = 'Password must contain at least one uppercase letter'
    else if (!/[0-9]/.test(form.password))
      errs.password = 'Password must contain at least one number'

    if (!form.confirmPassword)
      errs.confirmPassword = 'Please confirm your password'
    else if (form.password !== form.confirmPassword)
      errs.confirmPassword = 'Passwords do not match'

    return errs
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }

    setLoading(true)
    setApiError('')

    try {
      const res  = await fetch(`${API}/register`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(form),
      })
      const data = await res.json()

      if (!res.ok) {
        // Map server validation errors back to fields
        if (data.errors) {
          const fieldErrs = {}
          data.errors.forEach(err => { fieldErrs[err.path] = err.msg })
          setErrors(fieldErrs)
        } else {
          setApiError(data.message || 'Registration failed')
        }
        return
      }

      // Registration successful — send to login with a success message
      navigate('/login', { state: { registered: true, email: form.email } })
    } catch {
      setApiError('Unable to reach the server. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  /* ── Password strength indicator ── */
  function passwordStrength(pw) {
    if (!pw) return null
    let score = 0
    if (pw.length >= 8)        score++
    if (/[A-Z]/.test(pw))      score++
    if (/[0-9]/.test(pw))      score++
    if (/[^A-Za-z0-9]/.test(pw)) score++
    if (score <= 1) return { label: 'Weak',   color: 'bg-red-400',    width: 'w-1/4' }
    if (score === 2) return { label: 'Fair',   color: 'bg-orange-400', width: 'w-2/4' }
    if (score === 3) return { label: 'Good',   color: 'bg-yellow-400', width: 'w-3/4' }
    return               { label: 'Strong', color: 'bg-green-500',  width: 'w-full' }
  }
  const strength = passwordStrength(form.password)

  return (
    <div className="min-h-screen bg-[#f5f0e8] flex flex-col">
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-4xl bg-white rounded-2xl shadow-xl overflow-hidden flex">

          {/* ── Left panel — teal hero ── */}
          <div className="w-[420px] relative overflow-hidden flex-shrink-0 min-h-[600px]">
            <div className="absolute inset-0 bg-[#0d6e63]" />
            <div className="absolute inset-0 bg-gradient-to-b from-[#0a5a50]/80 via-[#0d6e63]/70 to-[#0a5a50]/90" />

            {/* Decorative mockup */}
            <div className="absolute top-16 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 opacity-30">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/>
                <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
              </svg>
              <div className="bg-white/10 rounded-lg p-3 w-48 flex flex-col gap-2 mt-1">
                <div className="h-2 bg-white/30 rounded w-3/4" />
                <div className="h-6 bg-white/20 rounded border border-white/20" />
                <div className="h-2 bg-white/30 rounded w-1/2 mt-1" />
                <div className="h-6 bg-white/20 rounded border border-white/20" />
              </div>
            </div>

            {/* Content */}
            <div className="relative z-10 flex flex-col justify-end h-full p-10 pb-12">
              <h1 className="text-3xl font-extrabold text-white mb-4 leading-tight">
                Master Your Craft
              </h1>
              <p className="text-sm text-white/75 leading-relaxed mb-10 max-w-xs">
                Join a dedicated community of researchers and students. Step into a digital sanctuary designed for deep work, cognitive ease, and shared academic excellence.
              </p>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: '12k+', label: 'ACTIVE SCHOLARS' },
                  { value: '450+', label: 'STUDY ROOMS' },
                ].map(s => (
                  <div key={s.label} className="bg-white/10 border border-white/20 rounded-xl p-4 text-center backdrop-blur-sm">
                    <div className="text-2xl font-extrabold text-white">{s.value}</div>
                    <div className="text-[0.6rem] font-semibold text-white/60 tracking-widest uppercase mt-0.5">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── Right panel — form ── */}
          <div className="flex-1 p-10 flex flex-col justify-center">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 mb-8">
              <Logo full size={28} />
            </Link>

            <div className="mb-6">
              <h2 className="text-3xl font-extrabold text-[#1a1a2e]">Create Account</h2>
              <p className="text-sm text-gray-400 mt-1.5">Begin your journey toward intentional learning.</p>
            </div>

            {/* API-level error */}
            {apiError && (
              <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600 flex items-center gap-2">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                {apiError}
              </div>
            )}

            <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>

              {/* Full Name */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-[#1a1a2e]">Full Name</label>
                <div className={`flex items-center gap-2.5 border rounded-lg px-3 py-2.5 bg-gray-50 transition-all focus-within:ring-1 ${errors.name ? 'border-red-400 focus-within:ring-red-200' : 'border-gray-200 focus-within:border-[#2a9d8f] focus-within:ring-[#2a9d8f]'}`}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                    <circle cx="12" cy="7" r="4"/>
                  </svg>
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    className="flex-1 bg-transparent text-sm text-gray-700 placeholder-gray-400 outline-none"
                    autoComplete="name"
                  />
                </div>
                {errors.name && <p className="text-xs text-red-500">{errors.name}</p>}
              </div>

              {/* Email */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-[#1a1a2e]">Email Address</label>
                <div className={`flex items-center gap-2.5 border rounded-lg px-3 py-2.5 bg-gray-50 transition-all focus-within:ring-1 ${errors.email ? 'border-red-400 focus-within:ring-red-200' : 'border-gray-200 focus-within:border-[#2a9d8f] focus-within:ring-[#2a9d8f]'}`}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                    <polyline points="22,6 12,13 2,6"/>
                  </svg>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="name@university.edu"
                    className="flex-1 bg-transparent text-sm text-gray-700 placeholder-gray-400 outline-none"
                    autoComplete="email"
                  />
                </div>
                {errors.email && <p className="text-xs text-red-500">{errors.email}</p>}
              </div>

              {/* Password row */}
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-[#1a1a2e]">Password</label>
                  <div className={`flex items-center gap-2 border rounded-lg px-3 py-2.5 bg-gray-50 transition-all focus-within:ring-1 ${errors.password ? 'border-red-400 focus-within:ring-red-200' : 'border-gray-200 focus-within:border-[#2a9d8f] focus-within:ring-[#2a9d8f]'}`}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                      <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                    </svg>
                    <input
                      type={showPw ? 'text' : 'password'}
                      name="password"
                      value={form.password}
                      onChange={handleChange}
                      placeholder="••••••••"
                      className="flex-1 min-w-0 bg-transparent text-sm text-gray-700 placeholder-gray-400 outline-none"
                      autoComplete="new-password"
                    />
                    <button type="button" onClick={() => setShowPw(p => !p)} className="text-gray-400 hover:text-gray-600 flex-shrink-0">
                      <EyeIcon open={showPw} />
                    </button>
                  </div>
                  {/* Strength bar */}
                  {form.password && strength && (
                    <div className="flex items-center gap-2 mt-0.5">
                      <div className="flex-1 h-1 bg-gray-100 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full transition-all ${strength.color} ${strength.width}`} />
                      </div>
                      <span className="text-[0.6rem] font-semibold text-gray-400">{strength.label}</span>
                    </div>
                  )}
                  {errors.password && <p className="text-xs text-red-500">{errors.password}</p>}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-[#1a1a2e]">Confirm Password</label>
                  <div className={`flex items-center gap-2 border rounded-lg px-3 py-2.5 bg-gray-50 transition-all focus-within:ring-1 ${errors.confirmPassword ? 'border-red-400 focus-within:ring-red-200' : 'border-gray-200 focus-within:border-[#2a9d8f] focus-within:ring-[#2a9d8f]'}`}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                    </svg>
                    <input
                      type={showConfirm ? 'text' : 'password'}
                      name="confirmPassword"
                      value={form.confirmPassword}
                      onChange={handleChange}
                      placeholder="••••••••"
                      className="flex-1 min-w-0 bg-transparent text-sm text-gray-700 placeholder-gray-400 outline-none"
                      autoComplete="new-password"
                    />
                    <button type="button" onClick={() => setShowConfirm(p => !p)} className="text-gray-400 hover:text-gray-600 flex-shrink-0">
                      <EyeIcon open={showConfirm} />
                    </button>
                  </div>
                  {errors.confirmPassword && <p className="text-xs text-red-500">{errors.confirmPassword}</p>}
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#1a3a35] text-white font-semibold text-sm py-3 rounded-lg flex items-center justify-center gap-2 hover:bg-[#2a9d8f] transition-colors mt-1 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
                    </svg>
                    Creating account…
                  </>
                ) : (
                  <>
                    Create Account
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="5" y1="12" x2="19" y2="12"/>
                      <polyline points="12 5 19 12 12 19"/>
                    </svg>
                  </>
                )}
              </button>
            </form>

            {/* Sign in link */}
            <p className="text-center text-sm text-gray-400 mt-6">
              Already a member?{' '}
              <Link to="/login" className="text-[#2a9d8f] font-semibold hover:underline">
                Sign in here
              </Link>
            </p>
          </div>

        </div>
      </div>

      <div className="flex items-center justify-center gap-2 py-4">
        <Logo size={18} />
        <p className="text-xs text-gray-400">© 2024 StudySphere. Designed for Deep Work.</p>
      </div>
    </div>
  )
}

function EyeIcon({ open }) {
  return open ? (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
      <line x1="1" y1="1" x2="23" y2="23"/>
    </svg>
  ) : (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>
  )
}
