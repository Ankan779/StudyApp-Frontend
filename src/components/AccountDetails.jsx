import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import DashboardNav from './DashboardNav'
import Logo from './Logo'

const BACKEND_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'
const API = `${BACKEND_URL}/api/auth`

function getInitials(name = '') {
  return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || '?'
}

/* ── Section card wrapper ── */
function Section({ title, desc, children }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
      <div className="px-6 py-5 border-b border-gray-100">
        <h2 className="text-sm font-bold text-[#1a1a2e]">{title}</h2>
        {desc && <p className="text-xs text-gray-400 mt-0.5">{desc}</p>}
      </div>
      <div className="px-6 py-5">{children}</div>
    </div>
  )
}

/* ── Input field ── */
function Field({ label, error, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-semibold text-[#1a1a2e]">{label}</label>
      {children}
      {error && (
        <p className="text-xs text-red-500 flex items-center gap-1">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          {error}
        </p>
      )}
    </div>
  )
}

function TextInput({ name, value, onChange, placeholder, type = 'text', disabled, autoComplete }) {
  return (
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      disabled={disabled}
      autoComplete={autoComplete}
      className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-700 placeholder-gray-400 bg-gray-50 outline-none focus:border-[#2a9d8f] focus:ring-1 focus:ring-[#2a9d8f] transition-all disabled:opacity-50 disabled:cursor-not-allowed w-full"
    />
  )
}

function PasswordInput({ name, value, onChange, placeholder, autoComplete }) {
  const [show, setShow] = useState(false)
  return (
    <div className="flex items-center border border-gray-200 rounded-lg px-3 py-2.5 bg-gray-50 focus-within:border-[#2a9d8f] focus-within:ring-1 focus-within:ring-[#2a9d8f] transition-all">
      <input
        type={show ? 'text' : 'password'}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className="flex-1 bg-transparent text-sm text-gray-700 placeholder-gray-400 outline-none"
      />
      <button type="button" onClick={() => setShow(v => !v)} className="text-gray-400 hover:text-gray-600 ml-2 flex-shrink-0">
        {show ? (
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
        )}
      </button>
    </div>
  )
}

/* ── Toast notification ── */
function Toast({ message, type }) {
  if (!message) return null
  const isSuccess = type === 'success'
  return (
    <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-xl text-sm font-medium transition-all ${isSuccess ? 'bg-[#1a3a35] text-white' : 'bg-red-500 text-white'}`}>
      {isSuccess ? (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
      ) : (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
      )}
      {message}
    </div>
  )
}

/* ════════════════════════════════════════════
   Main component
════════════════════════════════════════════ */
export default function AccountDetails() {
  const { user, token, login } = useAuth()
  const navigate = useNavigate()

  /* ── Profile form ── */
  const [profile, setProfile]       = useState({ name: user?.name || '', email: user?.email || '' })
  const [profileErrors, setProfileErrors] = useState({})
  const [profileLoading, setProfileLoading] = useState(false)

  /* ── Password form ── */
  const [passwords, setPasswords]   = useState({ currentPassword: '', newPassword: '', confirmNewPassword: '' })
  const [passwordErrors, setPasswordErrors] = useState({})
  const [passwordLoading, setPasswordLoading] = useState(false)

  /* ── Toast ── */
  const [toast, setToast] = useState({ message: '', type: '' })

  function showToast(message, type = 'success') {
    setToast({ message, type })
    setTimeout(() => setToast({ message: '', type: '' }), 3500)
  }

  /* ── Helpers ── */
  function handleProfileChange(e) {
    setProfile(p => ({ ...p, [e.target.name]: e.target.value }))
    setProfileErrors(p => ({ ...p, [e.target.name]: '' }))
  }
  function handlePasswordChange(e) {
    setPasswords(p => ({ ...p, [e.target.name]: e.target.value }))
    setPasswordErrors(p => ({ ...p, [e.target.name]: '' }))
  }

  /* ── Submit profile update ── */
  async function handleProfileSubmit(e) {
    e.preventDefault()
    const errs = {}
    if (!profile.name.trim())          errs.name  = 'Name is required'
    else if (profile.name.trim().length < 2) errs.name = 'Name must be at least 2 characters'
    if (!profile.email.trim())         errs.email = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)) errs.email = 'Enter a valid email'
    if (Object.keys(errs).length) { setProfileErrors(errs); return }

    setProfileLoading(true)
    try {
      const res  = await fetch(`${API}/update`, {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body:    JSON.stringify({ name: profile.name, email: profile.email }),
      })
      const data = await res.json()
      if (!res.ok) {
        if (data.errors) {
          const fe = {}; data.errors.forEach(e => { fe[e.path] = e.msg }); setProfileErrors(fe)
        } else { showToast(data.message || 'Update failed', 'error') }
        return
      }
      login(token, data.user) // refresh context with updated user
      showToast('Profile updated successfully')
    } catch {
      showToast('Unable to reach the server', 'error')
    } finally {
      setProfileLoading(false)
    }
  }

  /* ── Submit password update ── */
  async function handlePasswordSubmit(e) {
    e.preventDefault()
    const errs = {}
    if (!passwords.currentPassword)    errs.currentPassword    = 'Current password is required'
    if (!passwords.newPassword)        errs.newPassword        = 'New password is required'
    else if (passwords.newPassword.length < 8) errs.newPassword = 'Must be at least 8 characters'
    else if (!/[A-Z]/.test(passwords.newPassword)) errs.newPassword = 'Must contain an uppercase letter'
    else if (!/[0-9]/.test(passwords.newPassword)) errs.newPassword = 'Must contain a number'
    if (!passwords.confirmNewPassword) errs.confirmNewPassword = 'Please confirm your new password'
    else if (passwords.newPassword !== passwords.confirmNewPassword) errs.confirmNewPassword = 'Passwords do not match'
    if (Object.keys(errs).length) { setPasswordErrors(errs); return }

    setPasswordLoading(true)
    try {
      const res  = await fetch(`${API}/update`, {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body:    JSON.stringify(passwords),
      })
      const data = await res.json()
      if (!res.ok) {
        if (data.errors) {
          const fe = {}; data.errors.forEach(e => { fe[e.path] = e.msg }); setPasswordErrors(fe)
        } else { showToast(data.message || 'Update failed', 'error') }
        return
      }
      setPasswords({ currentPassword: '', newPassword: '', confirmNewPassword: '' })
      showToast('Password changed successfully')
    } catch {
      showToast('Unable to reach the server', 'error')
    } finally {
      setPasswordLoading(false)
    }
  }

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : '—'

  return (
    <div className="min-h-screen bg-[#f8f9fa] flex flex-col">
      <DashboardNav />

      <main className="flex-1 max-w-3xl w-full mx-auto px-6 py-10">

        {/* Page header */}
        <div className="flex items-center gap-3 mb-8">
          <button onClick={() => navigate(-1)} className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-gray-400 hover:border-[#2a9d8f] hover:text-[#2a9d8f] transition-colors">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6"/>
            </svg>
          </button>
          <div>
            <h1 className="text-2xl font-extrabold text-[#1a1a2e]">Account Details</h1>
            <p className="text-sm text-gray-400 mt-0.5">Manage your profile and security settings</p>
          </div>
        </div>

        <div className="flex flex-col gap-6">

          {/* ── Avatar card ── */}
          <div className="bg-white rounded-2xl border border-gray-100 px-6 py-5 flex items-center gap-5">
            <div className="w-16 h-16 rounded-full bg-[#1a3a35] flex items-center justify-center text-white text-xl font-extrabold flex-shrink-0">
              {getInitials(user?.name)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-base font-bold text-[#1a1a2e] truncate">{user?.name}</p>
              <p className="text-sm text-gray-400 truncate">{user?.email}</p>
              <p className="text-xs text-gray-300 mt-1">Member since {memberSince}</p>
            </div>
          </div>

          {/* ── Profile info ── */}
          <Section title="Profile Information" desc="Update your name and email address">
            <form onSubmit={handleProfileSubmit} noValidate className="flex flex-col gap-4">
              <Field label="Full Name" error={profileErrors.name}>
                <TextInput name="name" value={profile.name} onChange={handleProfileChange} placeholder="Your full name" autoComplete="name" />
              </Field>
              <Field label="Email Address" error={profileErrors.email}>
                <TextInput name="email" value={profile.email} onChange={handleProfileChange} placeholder="your@email.com" type="email" autoComplete="email" />
              </Field>
              <div className="flex justify-end pt-1">
                <button type="submit" disabled={profileLoading}
                  className="flex items-center gap-2 bg-[#1a3a35] text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-[#2a9d8f] transition-colors disabled:opacity-60 disabled:cursor-not-allowed">
                  {profileLoading ? (
                    <><svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>Saving…</>
                  ) : (
                    <><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>Save Changes</>
                  )}
                </button>
              </div>
            </form>
          </Section>

          {/* ── Change password ── */}
          <Section title="Change Password" desc="Use a strong password with uppercase letters and numbers">
            <form onSubmit={handlePasswordSubmit} noValidate className="flex flex-col gap-4">
              <Field label="Current Password" error={passwordErrors.currentPassword}>
                <PasswordInput name="currentPassword" value={passwords.currentPassword} onChange={handlePasswordChange} placeholder="••••••••" autoComplete="current-password" />
              </Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label="New Password" error={passwordErrors.newPassword}>
                  <PasswordInput name="newPassword" value={passwords.newPassword} onChange={handlePasswordChange} placeholder="••••••••" autoComplete="new-password" />
                </Field>
                <Field label="Confirm New Password" error={passwordErrors.confirmNewPassword}>
                  <PasswordInput name="confirmNewPassword" value={passwords.confirmNewPassword} onChange={handlePasswordChange} placeholder="••••••••" autoComplete="new-password" />
                </Field>
              </div>
              <div className="flex justify-end pt-1">
                <button type="submit" disabled={passwordLoading}
                  className="flex items-center gap-2 bg-[#1a3a35] text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-[#2a9d8f] transition-colors disabled:opacity-60 disabled:cursor-not-allowed">
                  {passwordLoading ? (
                    <><svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>Updating…</>
                  ) : (
                    <><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>Update Password</>
                  )}
                </button>
              </div>
            </form>
          </Section>

          {/* ── Account info (read-only) ── */}
          <Section title="Account Info">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Account ID</p>
                <p className="text-sm font-mono text-gray-500 truncate">{user?._id}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Member Since</p>
                <p className="text-sm text-gray-600">{memberSince}</p>
              </div>
            </div>
          </Section>

        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-100 px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Logo size={20} />
          <p className="text-xs text-gray-400">© 2024 StudySphere. Designed for Deep Work.</p>
        </div>
        <nav className="flex gap-5">
          {['Help', 'Privacy', 'Terms'].map(l => (
            <a key={l} href="#" className="text-xs text-gray-400 hover:text-[#1a1a2e] transition-colors">{l}</a>
          ))}
        </nav>
      </footer>

      <Toast message={toast.message} type={toast.type} />
    </div>
  )
}
