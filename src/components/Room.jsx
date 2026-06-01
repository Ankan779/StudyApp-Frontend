import { useState, useRef, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import DashboardNav from './DashboardNav'
import RoomSidebar from './RoomSidebar'
import Logo from './Logo'
import { useAuth } from '../context/AuthContext'
import { apiGetTasks, apiCreateTask, apiUpdateTask, apiDeleteTask } from '../api/rooms'

/* ── Avatar helpers ── */
const AVATAR_BG = ['#1a3a35','#2a9d8f','#e76f51','#f4a261','#6c63ff','#57c785']
function avatarColor(name = '') {
  let h = 0
  for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h)
  return AVATAR_BG[Math.abs(h) % AVATAR_BG.length]
}
function initials(name = '') {
  return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || '?'
}

/* ── Tag config ── */
const TAG_OPTIONS = ['RESEARCH','DRAFTING','ANALYSIS','EXAM PREP','REVIEW','DESIGN','OTHER']
const TAG_COLORS = {
  RESEARCH:  'bg-blue-50 text-blue-500',
  DRAFTING:  'bg-orange-50 text-orange-500',
  ANALYSIS:  'bg-teal-50 text-teal-600',
  'EXAM PREP':'bg-gray-100 text-gray-500',
  REVIEW:    'bg-purple-50 text-purple-500',
  DESIGN:    'bg-pink-50 text-pink-500',
  OTHER:     'bg-yellow-50 text-yellow-600',
}

/* ── Status config ── */
const STATUS_OPTIONS = [
  { value: 'not_started', label: 'Not Started', dot: 'bg-gray-400',  text: 'text-gray-500',  bg: 'bg-gray-50'  },
  { value: 'ongoing',     label: 'Ongoing',     dot: 'bg-blue-400',  text: 'text-blue-500',  bg: 'bg-blue-50'  },
  { value: 'completed',   label: 'Completed',   dot: 'bg-green-500', text: 'text-green-600', bg: 'bg-green-50' },
]
function statusCfg(v) { return STATUS_OPTIONS.find(s => s.value === v) || STATUS_OPTIONS[0] }

/* ── Column config ── */
const COLS = [
  { id: 'todo',  label: 'To-Do',  dot: 'bg-gray-400'  },
  { id: 'doing', label: 'Doing',  dot: 'bg-blue-400'  },
  { id: 'done',  label: 'Done',   dot: 'bg-green-400' },
]

/* ── Members panel ── */
function MembersPanel({ members = [], onClose }) {
  return (
    <div className="absolute top-10 right-0 w-64 bg-white border border-gray-100 rounded-2xl shadow-xl z-50 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <span className="text-sm font-bold text-[#1a1a2e]">
          Members
          <span className="ml-1.5 text-xs font-bold text-gray-400 bg-gray-100 rounded-full px-1.5">{members.length}</span>
        </span>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>
      <div className="py-1 max-h-72 overflow-y-auto">
        {members.map((m, i) => (
          <div key={m._id || i} className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50">
            <div className="relative flex-shrink-0">
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ background: avatarColor(m.name) }}>
                {initials(m.name)}
              </div>
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white bg-green-400" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-[#1a1a2e] truncate">{m.name}</p>
              <p className="text-[0.6rem] text-gray-400 truncate">{m.email}</p>
            </div>
          </div>
        ))}
        {members.length === 0 && <p className="text-xs text-gray-400 text-center py-4">No members found</p>}
      </div>
    </div>
  )
}

/* ── Add Task Modal ── */
function AddTaskModal({ onClose, onAdd, members }) {
  const [title, setTitle]     = useState('')
  const [desc, setDesc]       = useState('')
  const [tag, setTag]         = useState('RESEARCH')
  const [assignee, setAssignee] = useState('')
  const [errors, setErrors]   = useState({})

  function handleSubmit() {
    if (!title.trim()) { setErrors({ title: 'Title is required' }); return }
    const now = new Date()
    const dateStr = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    const assignedMember = members.find(m => m._id === assignee || m.name === assignee) || null
    onAdd({
      id:        Date.now(),
      title:     title.trim(),
      desc:      desc.trim() || null,
      tag,
      tagColor:  TAG_COLORS[tag],
      assignee:  assignedMember,
      createdAt: dateStr,
      status:    'not_started',
      colId:     'todo',
    })
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h3 className="text-base font-bold text-[#1a1a2e]">Create Task</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
        <div className="px-6 py-5 flex flex-col gap-4">
          {/* Title */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-[#1a1a2e]">Title <span className="text-red-400">*</span></label>
            <input autoFocus type="text" value={title} onChange={e => { setTitle(e.target.value); setErrors({}) }}
              placeholder="What needs to be done?"
              className={`border rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-1 bg-gray-50 transition-all ${errors.title ? 'border-red-400 focus:ring-red-200' : 'border-gray-200 focus:border-[#2a9d8f] focus:ring-[#2a9d8f]'}`} />
            {errors.title && <p className="text-xs text-red-500">{errors.title}</p>}
          </div>
          {/* Description */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-[#1a1a2e]">Description</label>
            <textarea value={desc} onChange={e => setDesc(e.target.value)} rows={3}
              placeholder="Add more details…"
              className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#2a9d8f] focus:ring-1 focus:ring-[#2a9d8f] bg-gray-50 resize-none transition-all" />
          </div>
          {/* Tag + Assignee row */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-[#1a1a2e]">Type</label>
              <select value={tag} onChange={e => setTag(e.target.value)}
                className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#2a9d8f] focus:ring-1 focus:ring-[#2a9d8f] bg-gray-50">
                {TAG_OPTIONS.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-[#1a1a2e]">Assign to <span className="text-gray-400 font-normal">(optional)</span></label>
              <select value={assignee} onChange={e => setAssignee(e.target.value)}
                className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#2a9d8f] focus:ring-1 focus:ring-[#2a9d8f] bg-gray-50">
                <option value="">Unassigned</option>
                {members.map(m => <option key={m._id || m.name} value={m._id || m.name}>{m.name}</option>)}
              </select>
            </div>
          </div>
          <button onClick={handleSubmit}
            className="w-full bg-[#1a3a35] text-white text-sm font-semibold py-2.5 rounded-xl hover:bg-[#2a9d8f] transition-colors flex items-center justify-center gap-2 mt-1">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            Create Task
          </button>
        </div>
      </div>
    </div>
  )
}

/* ── Task Detail Modal ── */
function TaskDetailModal({ card, onClose, onStatusChange, onMoveCol, onDelete }) {
  const cfg = statusCfg(card.status)
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between px-6 py-5 border-b border-gray-100">
          <div className="flex-1 min-w-0 pr-4">
            <span className={`text-[0.6rem] font-bold px-2 py-0.5 rounded ${card.tagColor}`}>{card.tag}</span>
            <h2 className="text-lg font-extrabold text-[#1a1a2e] mt-2 leading-snug">{card.title}</h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 flex-shrink-0 mt-1">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
        {/* Body */}
        <div className="px-6 py-5 flex flex-col gap-5">
          {/* Description */}
          {card.desc && (
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Description</p>
              <p className="text-sm text-gray-600 leading-relaxed">{card.desc}</p>
            </div>
          )}
          {/* Meta grid */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Assigned To</p>
              {card.assignee ? (
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0" style={{ background: avatarColor(card.assignee.name) }}>
                    {initials(card.assignee.name)}
                  </div>
                  <span className="text-sm font-medium text-[#1a1a2e]">{card.assignee.name}</span>
                </div>
              ) : (
                <span className="text-sm text-gray-400">Unassigned</span>
              )}
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Created On</p>
              <div className="flex items-center gap-1.5 text-sm text-gray-600">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
                </svg>
                {card.createdAt || '—'}
              </div>
            </div>
          </div>
          {/* Status */}
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Status</p>
            <div className="flex gap-2 flex-wrap">
              {STATUS_OPTIONS.map(s => (
                <button key={s.value} onClick={() => onStatusChange(card.id, s.value)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                    card.status === s.value
                      ? `${s.bg} ${s.text} border-current`
                      : 'bg-gray-50 text-gray-400 border-gray-200 hover:border-gray-300'
                  }`}>
                  <span className={`w-2 h-2 rounded-full ${s.dot}`} />
                  {s.label}
                </button>
              ))}
            </div>
          </div>
          {/* Move column */}
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Column</p>
            <div className="flex gap-2">
              {COLS.map(col => (
                <button key={col.id} onClick={() => onMoveCol(card.id, col.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                    card.colId === col.id
                      ? 'bg-[#f0faf9] text-[#1a1a2e] border-[#c8e6e2]'
                      : 'bg-gray-50 text-gray-400 border-gray-200 hover:border-gray-300'
                  }`}>
                  <span className={`w-2 h-2 rounded-full ${col.dot}`} />
                  {col.label}
                </button>
              ))}
            </div>
          </div>
          {/* Delete */}
          <div className="pt-2 border-t border-gray-100">
            <button onClick={() => onDelete(card.id)}
              className="flex items-center gap-2 text-sm text-red-500 font-semibold hover:text-red-600 transition-colors">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                <path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
              </svg>
              Delete Task
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ── Kanban Card ── */
function KanbanCard({ card, onClick }) {
  const cfg = statusCfg(card.status)
  const isCompleted = card.status === 'completed'
  return (
    <div
      onClick={() => onClick(card)}
      className={`bg-white rounded-xl border border-gray-100 p-4 flex flex-col gap-2.5 shadow-sm hover:shadow-md transition-all cursor-pointer hover:border-[#c8e6e2] ${isCompleted ? 'opacity-75' : ''}`}
    >
      {/* Tag row */}
      <div className="flex items-center justify-between">
        <span className={`text-[0.6rem] font-bold px-2 py-0.5 rounded ${card.tagColor}`}>{card.tag}</span>
        {isCompleted && (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        )}
      </div>
      {/* Title */}
      <h4 className={`text-sm font-semibold leading-snug ${isCompleted ? 'line-through text-gray-400' : 'text-[#1a1a2e]'}`}>
        {card.title}
      </h4>
      {/* Description preview */}
      {card.desc && <p className="text-xs text-gray-400 leading-relaxed line-clamp-2">{card.desc}</p>}
      {/* Footer row */}
      <div className="flex items-center justify-between mt-1 pt-1 border-t border-gray-50">
        <div className="flex items-center gap-2">
          {/* Assignee avatar */}
          {card.assignee && (
            <div className="flex items-center gap-1.5">
              <div className="w-5 h-5 rounded-full flex items-center justify-center text-white text-[0.5rem] font-bold flex-shrink-0" style={{ background: avatarColor(card.assignee.name) }}>
                {initials(card.assignee.name)}
              </div>
              <span className="text-[0.6rem] text-gray-400 truncate max-w-[60px]">{card.assignee.name.split(' ')[0]}</span>
            </div>
          )}
          {/* Date */}
          {card.createdAt && (
            <div className="flex items-center gap-1 text-[0.6rem] text-gray-300">
              <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
              </svg>
              {card.createdAt}
            </div>
          )}
        </div>
        {/* Status badge */}
        <span className={`text-[0.6rem] font-semibold flex items-center gap-1 ${cfg.text}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
          {cfg.label}
        </span>
      </div>
    </div>
  )
}

/* ── Kanban Column ── */
function KanbanCol({ col, cards, onAddTask, onCardClick }) {
  return (
    <div className="flex-1 min-w-0 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${col.dot}`} />
          <span className="text-sm font-semibold text-[#1a1a2e]">{col.label}</span>
          <span className="text-xs font-bold text-gray-400 bg-gray-100 rounded-full px-1.5">{cards.length}</span>
        </div>
      </div>
      <div className="flex flex-col gap-3">
        {cards.map(card => <KanbanCard key={card.id} card={card} onClick={onCardClick} />)}
      </div>
      <button onClick={onAddTask}
        className="w-full border-2 border-dashed border-gray-200 rounded-xl py-3 text-sm text-gray-400 font-medium hover:border-[#2a9d8f] hover:text-[#2a9d8f] transition-colors flex items-center justify-center gap-1.5">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
        Add Task
      </button>
    </div>
  )
}

/* ── Main Room component ── */
export default function Room() {
  const location = useLocation()
  const { token } = useAuth()
  const room     = location.state?.room
  const roomId   = room?._id?.toString?.() || room?._id || null
  const roomName = room?.name || location.state?.roomName || 'Advanced Thermodynamics'
  const roomCode = room?.code || null
  const members  = room?.members || []

  const [tasks, setTasks]               = useState([])
  const [loadingTasks, setLoadingTasks] = useState(true)
  const [addingTask, setAddingTask]     = useState(false)
  const [selectedCard, setSelectedCard] = useState(null)
  const [codeCopied, setCodeCopied]     = useState(false)
  const [showMembers, setShowMembers]   = useState(false)
  const [taskError, setTaskError]       = useState('')
  const membersRef = useRef(null)

  /* ── Load tasks from API on mount ── */
  useEffect(() => {
    if (!roomId) { setLoadingTasks(false); return }
    apiGetTasks(token, roomId)
      .then(t => setTasks(t.map(normaliseTask)))
      .catch(err => {
        console.error('Failed to load tasks:', err)
        setTaskError('Failed to load tasks')
      })
      .finally(() => setLoadingTasks(false))
  }, [roomId, token])

  /* ── Normalise MongoDB task to frontend shape ── */
  function normaliseTask(t) {
    return {
      id:        t._id,
      title:     t.title,
      desc:      t.desc,
      tag:       t.tag,
      tagColor:  t.tagColor || TAG_COLORS[t.tag] || TAG_COLORS.OTHER,
      colId:     t.colId || 'todo',
      status:    t.status || 'not_started',
      assignee:  t.assignee?._id ? t.assignee : null,
      createdAt: t.createdAt,
    }
  }

  useEffect(() => {
    function handler(e) {
      if (membersRef.current && !membersRef.current.contains(e.target)) setShowMembers(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  /* ── Create task — wait for DB before updating UI ── */
  async function handleAddTask(card) {
    if (!roomId) {
      setTaskError('Room ID missing — please re-enter the room from the dashboard')
      return
    }
    try {
      const saved = await apiCreateTask(token, roomId, {
        title:     card.title,
        desc:      card.desc,
        tag:       card.tag,
        tagColor:  card.tagColor,
        assignee:  card.assignee
          ? { _id: card.assignee._id, name: card.assignee.name, email: card.assignee.email }
          : null,
        createdAt: card.createdAt,
      })
      setTasks(prev => [...prev, normaliseTask(saved)])
    } catch (err) {
      console.error('Create task failed:', err)
      setTaskError(err.message || 'Failed to create task')
      setTimeout(() => setTaskError(''), 4000)
    }
  }

  /* ── Update status ── */
  async function handleStatusChange(id, status) {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status } : t))
    if (selectedCard?.id === id) setSelectedCard(prev => ({ ...prev, status }))
    if (roomId) apiUpdateTask(token, roomId, id, { status }).catch(console.error)
  }

  /* ── Move column ── */
  async function handleMoveCol(id, colId) {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, colId } : t))
    if (selectedCard?.id === id) setSelectedCard(prev => ({ ...prev, colId }))
    if (roomId) apiUpdateTask(token, roomId, id, { colId }).catch(console.error)
  }

  /* ── Delete task ── */
  async function handleDeleteTask(id) {
    setTasks(prev => prev.filter(t => t.id !== id))
    setSelectedCard(null)
    if (roomId) apiDeleteTask(token, roomId, id).catch(console.error)
  }

  function copyCode() {
    if (!roomCode) return
    navigator.clipboard.writeText(roomCode)
    setCodeCopied(true)
    setTimeout(() => setCodeCopied(false), 1800)
  }

  return (
    <div className="h-screen bg-[#f8f9fa] flex flex-col overflow-hidden">
      <DashboardNav />
      <div className="flex flex-1 overflow-hidden">
        <RoomSidebar activeLabel="Task Board" room={room} />

        <main className="flex-1 flex flex-col overflow-auto">
          {/* Board header */}
          <div className="px-8 py-5 flex items-start justify-between border-b border-gray-100 bg-white flex-shrink-0">
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl font-extrabold text-[#1a1a2e]">{roomName}</h1>
                {roomCode && (
                  <button onClick={copyCode} title="Click to copy room code"
                    className="flex items-center gap-1.5 bg-[#f0faf9] border border-[#c8e6e2] rounded-lg px-2.5 py-1 hover:bg-[#2a9d8f]/10 transition-colors">
                    <span className="text-xs font-mono font-bold text-[#2a9d8f] tracking-wider">{roomCode}</span>
                    {codeCopied
                      ? <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#2a9d8f" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                      : <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#2a9d8f" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>}
                  </button>
                )}
              </div>
              <p className="text-sm text-gray-400 mt-0.5">Collaborative Task Management</p>
              {!roomId && (
                <p className="text-xs text-red-500 mt-1 font-semibold">⚠ Room ID not found — tasks cannot be saved. Re-enter the room from the dashboard.</p>
              )}
            </div>
            {/* Members button */}
            <div className="relative" ref={membersRef}>
              <button onClick={() => setShowMembers(v => !v)}
                className="flex items-center gap-2 border border-gray-200 rounded-xl px-3 py-1.5 text-sm font-medium text-gray-600 hover:border-[#2a9d8f] hover:text-[#2a9d8f] transition-colors">
                <div className="flex -space-x-1.5">
                  {members.slice(0, 3).map((m, i) => (
                    <div key={m._id || i} className="w-6 h-6 rounded-full border-2 border-white flex items-center justify-center text-white text-[0.55rem] font-bold" style={{ background: avatarColor(m.name) }}>
                      {initials(m.name)}
                    </div>
                  ))}
                  {members.length > 3 && (
                    <div className="w-6 h-6 rounded-full border-2 border-white bg-gray-200 flex items-center justify-center text-[0.55rem] font-bold text-gray-600">+{members.length - 3}</div>
                  )}
                </div>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                </svg>
                Members
                <span className="text-xs font-bold text-[#2a9d8f] bg-[#f0faf9] rounded-full px-1.5 py-0.5">{members.length}</span>
              </button>
              {showMembers && <MembersPanel members={members} onClose={() => setShowMembers(false)} />}
            </div>
          </div>

          {/* Kanban columns */}
          <div className="flex-1 p-8 overflow-auto">
            {loadingTasks ? (
              <div className="flex items-center justify-center h-40">
                <svg className="animate-spin text-[#2a9d8f]" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
                </svg>
              </div>
            ) : (
              <div className="flex gap-5 min-h-full">
                {COLS.map(col => (
                  <KanbanCol
                    key={col.id}
                    col={col}
                    cards={tasks.filter(t => t.colId === col.id)}
                    onAddTask={() => setAddingTask(true)}
                    onCardClick={setSelectedCard}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          <footer className="px-8 py-4 border-t border-gray-100 flex items-center justify-between flex-shrink-0">
            <div className="flex items-center gap-2.5">
              <Logo size={20} />
              <p className="text-xs text-gray-400">© 2024 StudySphere. Designed for Deep Work.</p>
            </div>
            <nav className="flex gap-5">
              {['Help','Privacy','Terms'].map(l => (
                <a key={l} href="#" className="text-xs text-gray-400 hover:text-[#1a1a2e] transition-colors">{l}</a>
              ))}
            </nav>
          </footer>
        </main>
      </div>

      {/* Modals */}
      {addingTask && (
        <AddTaskModal members={members} onClose={() => setAddingTask(false)} onAdd={handleAddTask} />
      )}
      {selectedCard && (
        <TaskDetailModal
          card={selectedCard}
          onClose={() => setSelectedCard(null)}
          onStatusChange={handleStatusChange}
          onMoveCol={handleMoveCol}
          onDelete={handleDeleteTask}
        />
      )}

      {/* Error toast */}
      {taskError && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3 rounded-2xl shadow-xl text-sm font-medium bg-red-500 text-white">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          {taskError}
        </div>
      )}
    </div>
  )
}
