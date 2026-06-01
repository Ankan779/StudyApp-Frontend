import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useRoom } from '../context/RoomContext'
import Logo from './Logo'

function getInitials(name = '') {
  return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || '?'
}

export default function DashboardNav() {
  const navigate         = useNavigate()
  const { pathname }     = useLocation()
  const { user, logout } = useAuth()
  const { activeRoom, myRooms } = useRoom()
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchValue, setSearchValue] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [showResults, setShowResults] = useState(false)
  const searchRef = useRef(null)
  const menuRef = useRef(null)

  const ROOM_PATHS = ['/room', '/room/chat', '/room/resource-hub', '/room/quizzes']
  const insideRoom = ROOM_PATHS.some(p => pathname.startsWith(p))

  useEffect(() => {
    function handler(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false)
      if (searchRef.current && !searchRef.current.contains(e.target)) setShowResults(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  function handleLogout() {
    logout()
    navigate('/login')
  }

  // Search functionality
  function handleSearch(query) {
    setSearchValue(query)
    if (!query.trim()) {
      setSearchResults([])
      setShowResults(false)
      return
    }
    
    const filtered = (myRooms || []).filter(room =>
      room.name.toLowerCase().includes(query.toLowerCase()) ||
      room.code.toLowerCase().includes(query.toLowerCase())
    )
    setSearchResults(filtered)
    setShowResults(true)
  }

  function handleSelectRoom(room) {
    setSearchValue('')
    setShowResults(false)
    navigate('/room', { state: { room } })
  }

  // When inside a room, "Study Rooms" goes back to the active room instead of the browse page
  function handleStudyRoomsClick() {
    // If user has an active room (whether currently inside it or browsed away), go back to it
    if (activeRoom) {
      navigate('/room', { state: { room: activeRoom } })
    } else {
      navigate('/study-rooms')
    }
  }

  const links = [
    {
      label: 'Dashboard',
      onClick: () => navigate('/dashboard'),
      active: pathname === '/dashboard',
    },
    {
      label: 'Study Rooms',
      onClick: handleStudyRoomsClick,
      active: pathname === '/study-rooms' || insideRoom,
    },
  ]

  return (
    <header className="bg-white border-b border-gray-100 px-8 h-14 flex items-center justify-between sticky top-0 z-50">
      <div className="flex items-center gap-8">
        <Link to="/"><Logo full size={28} /></Link>
        <nav className="flex items-center gap-6">
          {links.map(({ label, onClick, active }) => (
            <button
              key={label}
              onClick={onClick}
              className={`text-sm pb-0.5 transition-colors ${
                active
                  ? 'font-semibold text-[#1a1a2e] border-b-2 border-[#2a9d8f]'
                  : 'text-gray-400 hover:text-[#1a1a2e]'
              }`}
            >
              {label}
            </button>
          ))}
          {/* Active room pill */}
          {insideRoom && activeRoom && (
            <span className="flex items-center gap-1.5 text-xs font-semibold text-[#2a9d8f] bg-[#f0faf9] border border-[#c8e6e2] px-2.5 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              {activeRoom.name}
            </span>
          )}
        </nav>
      </div>

      <div className="flex items-center gap-3">
        {/* Search */}
        <div ref={searchRef} className="relative">
          <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 w-52">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input 
              type="text" 
              placeholder="Search rooms..."
              value={searchValue}
              onChange={(e) => handleSearch(e.target.value)}
              onFocus={() => searchValue && setShowResults(true)}
              className="bg-transparent text-sm text-gray-600 placeholder-gray-400 outline-none w-full" 
            />
          </div>
          
          {/* Search Results Dropdown */}
          {showResults && searchResults.length > 0 && (
            <div className="absolute top-full mt-2 w-64 bg-white border border-gray-100 rounded-xl shadow-xl z-50 overflow-hidden">
              <div className="py-1">
                {searchResults.map((room) => (
                  <button
                    key={room._id}
                    onClick={() => handleSelectRoom(room)}
                    className="w-full text-left px-4 py-2.5 hover:bg-gray-50 border-b border-gray-50 last:border-b-0 transition-colors"
                  >
                    <p className="text-sm font-semibold text-[#1a1a2e] truncate">{room.name}</p>
                    <p className="text-xs text-gray-400">{room.code}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
          
          {showResults && searchValue.trim() && searchResults.length === 0 && (
            <div className="absolute top-full mt-2 w-64 bg-white border border-gray-100 rounded-xl shadow-xl z-50 p-4 text-center">
              <p className="text-sm text-gray-400">No rooms found</p>
            </div>
          )}
        </div>

        {/* Bell */}
        <button className="p-2 rounded-lg text-gray-400 hover:bg-gray-100 transition-colors">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
          </svg>
        </button>

        {/* Avatar + dropdown */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen(v => !v)}
            className="w-9 h-9 rounded-full bg-[#1a3a35] flex items-center justify-center text-white text-xs font-bold hover:ring-2 hover:ring-[#2a9d8f] transition-all"
            aria-label="User menu"
          >
            {getInitials(user?.name)}
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-11 w-52 bg-white border border-gray-100 rounded-2xl shadow-xl overflow-hidden z-50">
              <div className="px-4 py-3 border-b border-gray-100">
                <p className="text-sm font-bold text-[#1a1a2e] truncate">{user?.name}</p>
                <p className="text-xs text-gray-400 truncate">{user?.email}</p>
              </div>

              <div className="py-1">
                <button
                  onClick={() => { setMenuOpen(false); navigate('/dashboard') }}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50 transition-colors text-left"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
                    <rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>
                  </svg>
                  Dashboard
                </button>
                <button
                  onClick={() => { setMenuOpen(false); navigate('/account') }}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50 transition-colors text-left"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                    <circle cx="12" cy="7" r="4"/>
                  </svg>
                  Account Details
                </button>
                <button
                  onClick={() => { setMenuOpen(false); handleStudyRoomsClick() }}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50 transition-colors text-left"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/>
                    <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
                  </svg>
                  {activeRoom ? 'Back to Room' : 'Study Rooms'}
                </button>
              </div>

              <div className="border-t border-gray-100 py-1">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors text-left"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                    <polyline points="16 17 21 12 16 7"/>
                    <line x1="21" y1="12" x2="9" y2="12"/>
                  </svg>
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
