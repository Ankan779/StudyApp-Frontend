import { createContext, useContext, useState, useEffect, useCallback } from 'react'

const BACKEND_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'
const API = `${BACKEND_URL}/api/auth`

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null)
  const [token, setToken]     = useState(() => localStorage.getItem('token'))
  const [loading, setLoading] = useState(true) // true while verifying token on mount

  /* ── On mount: verify stored token with /me ── */
  useEffect(() => {
    async function verify() {
      if (!token) { setLoading(false); return }
      try {
        const res = await fetch(`${API}/me`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (res.ok) {
          const data = await res.json()
          setUser(data.user)
        } else {
          // Token invalid / expired — clear it
          logout()
        }
      } catch {
        logout()
      } finally {
        setLoading(false)
      }
    }
    verify()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  /* ── Login: called after successful /login or /register ── */
  const login = useCallback((token, user) => {
    localStorage.setItem('token', token)
    localStorage.setItem('user',  JSON.stringify(user))
    setToken(token)
    setUser(user)
  }, [])

  /* ── Logout ── */
  const logout = useCallback(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken(null)
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

/* ── Hook ── */
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
