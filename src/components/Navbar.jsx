import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Logo from './Logo'

function getInitials(name = '') {
  return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || '?'
}

export default function Navbar() {
  const navigate    = useNavigate()
  const { user }    = useAuth()

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-gray-100 px-12 h-15 flex items-center justify-between">
      <Link to="/"><Logo full size={30} /></Link>

      <ul className="flex gap-7 list-none">
        {[
          { label: 'Home',     to: '/' },
          { label: 'Explore',  to: '#' },
          { label: 'Features', to: '#' },
        ].map(({ label, to }, i) => (
          <li key={label}>
            <Link
              to={to}
              className={`text-sm transition-colors ${
                i === 0
                  ? 'text-[#1a1a2e] font-semibold'
                  : 'text-gray-400 hover:text-[#1a1a2e]'
              }`}
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>

      <div className="flex items-center gap-3">
        {user ? (
          /* ── Logged-in state ── */
          <>
            <span className="text-sm text-gray-500 hidden sm:block">
              Hi, <span className="font-semibold text-[#1a1a2e]">{user.name.split(' ')[0]}</span>
            </span>
            <button
              onClick={() => navigate('/dashboard')}
              className="text-sm font-semibold bg-[#1a3a35] text-white px-4 py-1.5 rounded-lg hover:bg-[#2a9d8f] transition-colors flex items-center gap-2"
            >
              Go to Dashboard
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12"/>
                <polyline points="12 5 19 12 12 19"/>
              </svg>
            </button>
            {/* Avatar — clicking goes to dashboard, not logout */}
            <button
              onClick={() => navigate('/dashboard')}
              className="w-8 h-8 rounded-full bg-[#1a3a35] flex items-center justify-center text-white text-xs font-bold hover:ring-2 hover:ring-[#2a9d8f] transition-all"
              aria-label="Go to dashboard"
            >
              {getInitials(user.name)}
            </button>
          </>
        ) : (
          /* ── Logged-out state ── */
          <>
            <button
              aria-label="Notifications"
              className="p-1.5 rounded-md text-gray-400 hover:bg-gray-100 transition-colors"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
              </svg>
            </button>
            <button
              onClick={() => navigate('/login')}
              className="text-sm font-medium text-gray-600 hover:text-[#1a1a2e] transition-colors px-3 py-1.5"
            >
              Sign In
            </button>
            <button
              onClick={() => navigate('/register')}
              className="text-sm font-semibold bg-[#1a3a35] text-white px-4 py-1.5 rounded-lg hover:bg-[#2a9d8f] transition-colors"
            >
              Sign Up
            </button>
          </>
        )}
      </div>
    </nav>
  )
}
