import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import DashboardNav from './DashboardNav'
import { useAuth } from '../context/AuthContext'
import { apiCreateRoom, apiJoinRoom, apiGetMyRooms } from '../api/rooms'
import Logo from './Logo'

/* ── Subject tag colours ── */
const TAG_COLORS = {
  Science:      'bg-blue-50 text-blue-500',
  Humanities:   'bg-orange-50 text-orange-400',
  'Applied Math': 'bg-purple-50 text-purple-500',
  Engineering:  'bg-cyan-50 text-cyan-600',
  Arts:         'bg-pink-50 text-pink-500',
  Other:        'bg-gray-100 text-gray-500',
}
const AVATAR_BG = ['bg-teal-500','bg-indigo-500','bg-orange-400','bg-pink-500','bg-violet-500','bg-emerald-500']

function AvatarGroup({ members = [] }) {
  const shown = members.slice(0, 3)
  const extra = members.length - shown.length
  return (
    <div className="flex items-center">
      {shown.map((m, i) => (
        <div key={m._id} className={`w-7 h-7 rounded-full border-2 border-white ${AVATAR_BG[i % AVATAR_BG.length]} -ml-2 first:ml-0 flex items-center justify-center text-white text-[0.55rem] font-bold`}>
          {m.name?.[0]?.toUpperCase()}
        </div>
      ))}
      {extra > 0 && (
        <div className="w-7 h-7 rounded-full border-2 border-white bg-gray-200 -ml-2 flex items-center justify-center text-[0.6rem] font-bold text-gray-600">
          +{extra}
        </div>
      )}
    </div>
  )
}

/* ── Create Room Modal ── */
function CreateModal({ onClose, onCreate }) {
  const { token } = useAuth()
  const [name, setName]       = useState('')
  const [subject, setSubject] = useState('Science')
  const [error, setError]     = useState('')
  const [loading, setLoading] = useState(false)

  async function handleCreate() {
    if (!name.trim()) { setError('Room name is required'); return }
    setLoading(true); setError('')
    try {
      const room = await apiCreateRoom(token, { name: name.trim(), subject })
      onCreate(room)
    } catch (err) {
      setError(err.errors?.[0]?.msg || err.message || 'Failed to create room')
    } finally { setLoading(false) }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-base font-bold text-[#1a1a2e]">Create a Room</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
        <div className="px-6 py-5 flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-[#1a1a2e]">Room Name</label>
            <input autoFocus type="text" value={name} onChange={e => { setName(e.target.value); setError('') }}
              onKeyDown={e => e.key === 'Enter' && handleCreate()}
              placeholder="e.g. Advanced Thermodynamics"
              className={`border rounded-lg px-3 py-2.5 text-sm text-gray-700 placeholder-gray-400 outline-none focus:ring-1 bg-gray-50 transition-all ${error ? 'border-red-400 focus:ring-red-200' : 'border-gray-200 focus:border-[#2a9d8f] focus:ring-[#2a9d8f]'}`}
            />
            {error && <p className="text-xs text-red-500">{error}</p>}
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-[#1a1a2e]">Subject</label>
            <select value={subject} onChange={e => setSubject(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-[#2a9d8f] focus:ring-1 focus:ring-[#2a9d8f] bg-gray-50">
              {['Science','Humanities','Applied Math','Engineering','Arts','Other'].map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <button onClick={handleCreate} disabled={loading}
            className="w-full bg-[#1a3a35] text-white font-semibold text-sm py-2.5 rounded-lg hover:bg-[#2a9d8f] transition-colors flex items-center justify-center gap-2 disabled:opacity-60">
            {loading
              ? <><svg className="animate-spin" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>Creating…</>
              : <>Create Room <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg></>}
          </button>
        </div>
      </div>
    </div>
  )
}

/* ── Main Dashboard ── */
export default function Dashboard() {
  const navigate        = useNavigate()
  const { user, token } = useAuth()
  const firstName       = user?.name?.split(' ')[0] || 'there'

  const [rooms, setRooms]         = useState([])
  const [loadingRooms, setLoadingRooms] = useState(true)
  const [showCreate, setShowCreate] = useState(false)

  useEffect(() => {
    apiGetMyRooms(token)
      .then(setRooms)
      .catch(console.error)
      .finally(() => setLoadingRooms(false))
  }, [token])

  function handleRoomCreated(room) {
    setShowCreate(false)
    setRooms(prev => [room, ...prev])
    navigate('/room', { state: { room } })
  }

  function enterRoom(room) {
    navigate('/room', { state: { room } })
  }

  return (
    <div className="min-h-screen bg-[#f8f9fa] flex flex-col">
      <DashboardNav />

      <main className="flex-1 max-w-5xl w-full mx-auto px-8 py-8">

        {/* Welcome row */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-2xl font-extrabold text-[#1a1a2e]">Welcome back, {firstName}.</h1>
            <p className="text-sm text-gray-400 mt-1">Ready to pick up where you left off?</p>
          </div>
          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 bg-[#1a3a35] text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-[#2a9d8f] transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/>
            </svg>
            Create New Room
          </button>
        </div>

        <div className="flex gap-6">

          {/* ── Left: rooms grid ── */}
          <div className="flex-1">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1a1a2e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                </svg>
                <h2 className="text-base font-bold text-[#1a1a2e]">My Rooms</h2>
                {!loadingRooms && <span className="text-xs font-bold text-gray-400 bg-gray-100 rounded-full px-1.5">{rooms.length}</span>}
              </div>
              <button onClick={() => navigate('/study-rooms')} className="text-sm text-[#2a9d8f] font-medium hover:underline">
                Browse All
              </button>
            </div>

            {loadingRooms ? (
              <div className="grid grid-cols-2 gap-4">
                {[1,2,3].map(i => (
                  <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5 h-44 animate-pulse">
                    <div className="h-3 bg-gray-100 rounded w-1/3 mb-3" />
                    <div className="h-4 bg-gray-100 rounded w-3/4 mb-2" />
                    <div className="h-3 bg-gray-100 rounded w-full mb-1" />
                    <div className="h-3 bg-gray-100 rounded w-2/3" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                {rooms.map(room => (
                  <div key={room._id} className="bg-white rounded-2xl border border-gray-100 p-5 flex flex-col gap-3 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between">
                      <span className={`text-[0.7rem] font-semibold px-2.5 py-0.5 rounded-full ${TAG_COLORS[room.subject] || TAG_COLORS.Other}`}>
                        {room.subject}
                      </span>
                      <AvatarGroup members={room.members} />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-[#1a1a2e] leading-snug">{room.name}</h3>
                      {/* Room code */}
                      <div className="flex items-center gap-1.5 mt-1.5">
                        <span className="text-[0.65rem] font-mono font-bold text-[#2a9d8f] bg-[#f0faf9] border border-[#c8e6e2] px-2 py-0.5 rounded-md tracking-wider">
                          {room.code}
                        </span>
                        <button
                          onClick={() => navigator.clipboard.writeText(room.code)}
                          title="Copy code"
                          className="text-gray-300 hover:text-[#2a9d8f] transition-colors"
                        >
                          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                          </svg>
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-auto pt-1">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-green-400" />
                        <span className="text-xs text-gray-400">{room.members.length} member{room.members.length !== 1 ? 's' : ''}</span>
                      </div>
                      <button
                        onClick={() => enterRoom(room)}
                        className="bg-[#1a3a35] text-white text-xs font-semibold px-4 py-1.5 rounded-lg hover:bg-[#2a9d8f] transition-colors"
                      >
                        Enter
                      </button>
                    </div>
                  </div>
                ))}

                {/* Empty / explore card */}
                <div
                  onClick={() => setShowCreate(true)}
                  className="bg-white rounded-2xl border-2 border-dashed border-gray-200 p-5 flex flex-col items-center justify-center gap-3 cursor-pointer hover:border-[#2a9d8f] hover:bg-[#f0faf9] transition-all min-h-[180px]"
                >
                  <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/>
                    </svg>
                  </div>
                  <span className="text-sm font-medium text-gray-400">
                    {rooms.length === 0 ? 'Create your first room' : 'Create another room'}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* ── Right: stats ── */}
          <div className="w-64 flex flex-col gap-4">
            <div className="bg-white rounded-2xl border border-gray-100 p-5">
              <h3 className="text-sm font-bold text-[#1a1a2e] mb-3">Deep Work Stats</h3>
              <div className="flex items-baseline gap-1.5 mb-3">
                <span className="text-3xl font-extrabold text-[#2a9d8f]">24.5</span>
                <span className="text-xs text-gray-400 font-medium">hours this week</span>
              </div>
              <div className="w-full h-1.5 bg-gray-100 rounded-full mb-4">
                <div className="h-1.5 bg-[#2a9d8f] rounded-full" style={{ width: '72%' }} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-gray-50 rounded-xl p-3 text-center">
                  <p className="text-[0.6rem] font-semibold text-gray-400 uppercase tracking-wider mb-1">Rooms</p>
                  <p className="text-xl font-extrabold text-[#1a1a2e]">{rooms.length}</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-3 text-center">
                  <p className="text-[0.6rem] font-semibold text-gray-400 uppercase tracking-wider mb-1">Rank</p>
                  <p className="text-xl font-extrabold text-[#1a1a2e]">Top 5%</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl overflow-hidden relative h-36 cursor-pointer group">
              <div className="absolute inset-0 bg-gradient-to-br from-[#1a3a35] via-[#0d6e63] to-[#2a9d8f]" />
              <div className="absolute inset-0 p-4 flex flex-col justify-end">
                <p className="text-white font-bold text-sm">Curated Resources</p>
                <p className="text-white/70 text-xs mt-0.5">Unlock premium focus playlists and guides.</p>
              </div>
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-white border-t border-gray-100 px-8 py-5">
        <div className="max-w-5xl mx-auto flex items-center justify-between flex-wrap gap-4">
          <div>
            <Logo full size={22} />
            <p className="text-xs text-gray-400 mt-0.5">© 2024 StudySphere. Designed for Deep Work.</p>
          </div>
          <nav className="flex gap-6">
            {['Help','Privacy','Terms'].map(l => (
              <a key={l} href="#" className="text-xs text-gray-400 hover:text-[#1a1a2e] transition-colors">{l}</a>
            ))}
          </nav>
        </div>
      </footer>

      {showCreate && <CreateModal onClose={() => setShowCreate(false)} onCreate={handleRoomCreated} />}
    </div>
  )
}
