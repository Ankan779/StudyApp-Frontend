import { Link } from 'react-router-dom'
import Logo from './Logo'

export default function Footer() {
  return (
    <footer className="flex items-center justify-between flex-wrap gap-3 px-12 py-6 border-t border-gray-100">
      <div className="flex flex-col gap-1">
        <Link to="/"><Logo full size={24} /></Link>
        <span className="text-xs text-gray-400">© 2026 StudySphere. Designed for Deep Work.</span>
      </div>

      <div className="flex items-center gap-6">
        <nav className="flex gap-5">
          {['Help', 'Privacy', 'Terms'].map(l => (
            <a key={l} href="#" className="text-xs text-gray-400 hover:text-[#1a1a2e] transition-colors">{l}</a>
          ))}
        </nav>
        <div className="flex gap-1.5">
          <button className="w-6 h-6 flex items-center justify-center border border-gray-200 rounded text-gray-400 hover:border-gray-400 hover:text-gray-600 transition-colors">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6"/>
            </svg>
          </button>
          <button className="w-6 h-6 flex items-center justify-center border border-gray-200 rounded text-gray-400 hover:border-gray-400 hover:text-gray-600 transition-colors">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
              <rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>
            </svg>
          </button>
        </div>
      </div>
    </footer>
  )
}
