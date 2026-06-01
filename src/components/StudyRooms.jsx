import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import DashboardNav from './DashboardNav'
import { useAuth } from '../context/AuthContext'
import { apiCreateRoom, apiJoinRoom } from '../api/rooms'
import Logo from './Logo'

/* ── Modal base ── */
function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-base font-bold text-[#1a1a2e]">{title}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  )
}

/* ── Join Room Modal ── */
function JoinModal({ onClose, onJoin }) {
  const { token } = useAuth()
  const [code, setCode]     = useState('')
  const [error, setError]   = useState('')
  const [loading, setLoading] = useState(false)

  async function handleJoin() {
    if (!code.trim()) { setError('Please enter a room code'); return }
    setLoading(true); setError('')
    try {
      const room = await apiJoinRoom(token, code.trim())
      onJoin(room)
    } catch (err) {
      setError(err.message || 'Failed to join room')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal title="Join a Room" onClose={onClose}>
      <p className="text-sm text-gray-400 mb-5">Enter the room code shared by your study group.</p>
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-[#1a1a2e]">Room Code</label>
          <input
            type="text"
            value={code}
            onChange={e => { setCode(e.target.value.toUpperCase()); setError('') }}
            onKeyDown={e => e.key === 'Enter' && handleJoin()}
            placeholder="e.g. PHYS-4821"
            autoFocus
            className={`border rounded-lg px-3 py-2.5 text-sm font-mono text-gray-700 placeholder-gray-400 outline-none focus:ring-1 bg-gray-50 transition-all ${error ? 'border-red-400 focus:border-red-400 focus:ring-red-200' : 'border-gray-200 focus:border-[#2a9d8f] focus:ring-[#2a9d8f]'}`}
          />
          {error && <p className="text-xs text-red-500">{error}</p>}
        </div>
        <button
          onClick={handleJoin}
          disabled={loading}
          className="w-full bg-[#1a3a35] text-white font-semibold text-sm py-2.5 rounded-lg hover:bg-[#2a9d8f] transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {loading ? (
            <><svg className="animate-spin" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>Joining…</>
          ) : (
            <>Join Room <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg></>
          )}
        </button>
      </div>
    </Modal>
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
      const msg = err.errors?.[0]?.msg || err.message || 'Failed to create room'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal title="Create a Room" onClose={onClose}>
      <p className="text-sm text-gray-400 mb-5">Set up a new study room for your group.</p>
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-[#1a1a2e]">Room Name</label>
          <input
            type="text"
            value={name}
            onChange={e => { setName(e.target.value); setError('') }}
            onKeyDown={e => e.key === 'Enter' && handleCreate()}
            placeholder="e.g. Advanced Thermodynamics"
            autoFocus
            className={`border rounded-lg px-3 py-2.5 text-sm text-gray-700 placeholder-gray-400 outline-none focus:ring-1 bg-gray-50 transition-all ${error ? 'border-red-400 focus:border-red-400 focus:ring-red-200' : 'border-gray-200 focus:border-[#2a9d8f] focus:ring-[#2a9d8f]'}`}
          />
          {error && <p className="text-xs text-red-500">{error}</p>}
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-[#1a1a2e]">Subject</label>
          <select
            value={subject}
            onChange={e => setSubject(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-[#2a9d8f] focus:ring-1 focus:ring-[#2a9d8f] bg-gray-50 transition-all"
          >
            {['Science', 'Humanities', 'Applied Math', 'Engineering', 'Arts', 'Other'].map(s => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
        <button
          onClick={handleCreate}
          disabled={loading}
          className="w-full bg-[#1a3a35] text-white font-semibold text-sm py-2.5 rounded-lg hover:bg-[#2a9d8f] transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {loading ? (
            <><svg className="animate-spin" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>Creating…</>
          ) : (
            <>Create Room <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg></>
          )}
        </button>
      </div>
    </Modal>
  )
}

/* ── Main component ── */
export default function StudyRooms() {
  const navigate = useNavigate()
  const [modal, setModal] = useState(null) // null | 'join' | 'create'

  function handleJoin(room) {
    setModal(null)
    navigate('/room', { state: { room } })
  }

  function handleCreate(room) {
    setModal(null)
    navigate('/room', { state: { room } })
  }

  return (
    <div className="min-h-screen bg-[#f8f9fa] flex flex-col">
      <DashboardNav />

      <main className="flex-1 flex flex-col items-center justify-center px-6 py-16">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-extrabold text-[#1a1a2e] mb-3">Study Rooms</h1>
          <p className="text-sm text-gray-400 max-w-sm">
            Join an existing room with a code, or create a new one for your group.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-6 w-full max-w-2xl">
          {/* Join */}
          <button
            onClick={() => setModal('join')}
            className="group bg-white border-2 border-gray-100 hover:border-[#2a9d8f] rounded-2xl p-8 flex flex-col items-center gap-4 transition-all hover:shadow-lg"
          >
            <div className="w-16 h-16 rounded-2xl bg-[#f0faf9] group-hover:bg-[#2a9d8f] flex items-center justify-center transition-colors">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#2a9d8f" className="group-hover:stroke-white transition-colors" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>
                <polyline points="10 17 15 12 10 7"/>
                <line x1="15" y1="12" x2="3" y2="12"/>
              </svg>
            </div>
            <div className="text-center">
              <h3 className="text-base font-bold text-[#1a1a2e] mb-1">Join a Room</h3>
              <p className="text-xs text-gray-400 leading-relaxed">Enter a room code to join your study group's active session.</p>
            </div>
            <span className="mt-auto text-xs font-semibold text-[#2a9d8f] group-hover:underline">Enter code →</span>
          </button>

          {/* Create */}
          <button
            onClick={() => setModal('create')}
            className="group bg-white border-2 border-gray-100 hover:border-[#2a9d8f] rounded-2xl p-8 flex flex-col items-center gap-4 transition-all hover:shadow-lg"
          >
            <div className="w-16 h-16 rounded-2xl bg-[#f0faf9] group-hover:bg-[#2a9d8f] flex items-center justify-center transition-colors">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#2a9d8f" className="group-hover:stroke-white transition-colors" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/>
                <line x1="12" y1="8" x2="12" y2="16"/>
                <line x1="8" y1="12" x2="16" y2="12"/>
              </svg>
            </div>
            <div className="text-center">
              <h3 className="text-base font-bold text-[#1a1a2e] mb-1">Create a Room</h3>
              <p className="text-xs text-gray-400 leading-relaxed">Start a new study room and invite your group with a shareable code.</p>
            </div>
            <span className="mt-auto text-xs font-semibold text-[#2a9d8f] group-hover:underline">Get started →</span>
          </button>
        </div>
      </main>

      <footer className="bg-white border-t border-gray-100 px-8 py-4 flex items-center justify-center gap-2.5">
        <Logo size={18} />
        <p className="text-xs text-gray-400">© 2024 StudySphere. Designed for Deep Work.</p>
      </footer>

      {modal === 'join'   && <JoinModal   onClose={() => setModal(null)} onJoin={handleJoin} />}
      {modal === 'create' && <CreateModal onClose={() => setModal(null)} onCreate={handleCreate} />}
    </div>
  )
}
