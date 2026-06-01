import { useState, useRef, useEffect, useCallback } from 'react'
import { useLocation } from 'react-router-dom'
import DashboardNav from './DashboardNav'
import RoomSidebar from './RoomSidebar'
import Logo from './Logo'
import { useAuth } from '../context/AuthContext'
import { useSocket } from '../context/SocketContext'
import { useRoom } from '../context/RoomContext'

/* ── Avatar helpers ── */
const AVATAR_COLORS = ['#1a3a35','#2a9d8f','#e76f51','#f4a261','#6c63ff','#e63946']
function avatarColor(name = '') {
  let h = 0
  for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h)
  return AVATAR_COLORS[Math.abs(h) % AVATAR_COLORS.length]
}
function initials(name = '') {
  return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || '?'
}

/* ── Code block ── */
function CodeBlock({ code }) {
  const [copied, setCopied] = useState(false)
  return (
    <div className="mt-2 rounded-xl overflow-hidden border border-white/10">
      <div className="flex items-center justify-between px-3 py-1.5 bg-black/30">
        <span className="text-[0.6rem] font-mono text-white/50 uppercase tracking-widest">code</span>
        <button onClick={() => { navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1500) }}
          className="text-[0.6rem] text-white/50 hover:text-white flex items-center gap-1">
          {copied
            ? <><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>Copied</>
            : <><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>Copy</>}
        </button>
      </div>
      <pre className="px-4 py-3 text-xs font-mono text-green-300 bg-[#0d1f1c] overflow-x-auto leading-relaxed whitespace-pre">{code}</pre>
    </div>
  )
}

/* ── Message bubble ── */
function MessageBubble({ msg, isSelf, showAvatar }) {
  if (msg.type === 'event') {
    return (
      <div className="flex justify-center my-3">
        <div className="flex items-center gap-2 bg-[#f0faf9] border border-[#c8e6e2] rounded-full px-4 py-1.5">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#2a9d8f" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/>
          </svg>
          <span className="text-xs font-medium text-[#2a9d8f]">{msg.text}</span>
        </div>
      </div>
    )
  }

  const senderName = msg.sender?.name || 'Unknown'
  const time = new Date(msg.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

  if (isSelf) {
    return (
      <div className="flex justify-end items-end gap-2.5 mb-1">
        <div className="flex flex-col items-end gap-1 max-w-[65%]">
          <div className="flex items-center gap-2">
            <span className="text-[0.65rem] text-gray-400">{time}</span>
            <span className="text-[0.65rem] font-semibold text-gray-500">You</span>
          </div>
          <div className="bg-[#1a3a35] text-white rounded-2xl rounded-br-sm px-4 py-3 text-sm leading-relaxed">
            {msg.text && <span>{msg.text}</span>}
            {msg.code && <CodeBlock code={msg.code} />}
          </div>
        </div>
        <div className="w-9 h-9 rounded-full flex-shrink-0 flex items-center justify-center text-white text-xs font-bold" style={{ background: '#2a9d8f' }}>
          {initials(senderName)}
        </div>
      </div>
    )
  }

  return (
    <div className="flex items-end gap-2.5 mb-1">
      {showAvatar
        ? <div className="w-9 h-9 rounded-full flex-shrink-0 flex items-center justify-center text-white text-xs font-bold" style={{ background: avatarColor(senderName) }}>{initials(senderName)}</div>
        : <div className="w-9 flex-shrink-0" />}
      <div className="flex flex-col gap-1 max-w-[65%]">
        {showAvatar && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#1a1a2e]">{senderName}</span>
            <span className="text-[0.65rem] text-gray-400">{time}</span>
          </div>
        )}
        <div className="bg-white border border-gray-100 rounded-2xl rounded-bl-sm px-4 py-3 text-sm text-[#1a1a2e] leading-relaxed shadow-sm">
          {msg.text && <span>{msg.text}</span>}
          {msg.code && <CodeBlock code={msg.code} />}
        </div>
      </div>
    </div>
  )
}

/* ── Emoji picker ── */
const EMOJIS = ['😊','😂','👍','🔥','💡','🎉','🤔','📚','✅','❓','💯','🙌']
function EmojiPicker({ onPick, onClose, anchorRef }) {
  const [pos, setPos] = useState({ bottom: 0, left: 0 })

  useEffect(() => {
    if (anchorRef?.current) {
      const rect = anchorRef.current.getBoundingClientRect()
      setPos({
        bottom: window.innerHeight - rect.top + 8,
        left:   rect.left,
      })
    }
  }, [anchorRef])

  return (
    <div
      style={{ position: 'fixed', bottom: pos.bottom, left: pos.left, zIndex: 9999 }}
      className="bg-white border border-gray-200 rounded-2xl shadow-2xl p-3 w-56"
    >
      <div className="grid grid-cols-6 gap-1">
        {EMOJIS.map(e => (
          <button key={e} onClick={() => { onPick(e); onClose() }}
            className="text-xl hover:bg-gray-100 rounded-lg p-1 transition-colors leading-none">{e}</button>
        ))}
      </div>
    </div>
  )
}

/* ── Members panel ── */
function MembersPanel({ members, onClose }) {
  return (
    <div className="absolute top-14 right-0 bg-white border border-gray-200 rounded-2xl shadow-xl z-50 w-64 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <span className="text-sm font-bold text-[#1a1a2e]">Members <span className="text-xs text-gray-400 font-normal ml-1">{members.length}</span></span>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>
      <div className="py-2 max-h-72 overflow-y-auto">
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
      </div>
    </div>
  )
}

/* ── Main RoomChat component ── */
export default function RoomChat() {
  const location    = useLocation()
  const { user }    = useAuth()
  const { socket }  = useSocket()
  const { clearUnread } = useRoom()

  const room     = location.state?.room
  const roomId   = room?._id
  const roomName = room?.name || 'Study Group'
  const roomCode = room?.code || null
  const members  = room?.members || []

  const [messages, setMessages]   = useState([])
  const [input, setInput]         = useState('')
  const [codeMode, setCodeMode]   = useState(false)
  const [showEmoji, setShowEmoji] = useState(false)
  const [showMembers, setShowMembers] = useState(false)
  const [connected, setConnected] = useState(false)

  const bottomRef  = useRef(null)
  const inputRef   = useRef(null)
  const emojiBtnRef = useRef(null)

  /* ── Join socket room + load history ── */
  useEffect(() => {
    if (!socket || !roomId) return

    setConnected(socket.connected)
    socket.emit('join_room', roomId)
    clearUnread()

    socket.on('connect',    () => setConnected(true))
    socket.on('disconnect', () => setConnected(false))

    socket.on('message_history', (history) => {
      setMessages(history)
    })

    socket.on('new_message', (msg) => {
      setMessages(prev => [...prev, msg])
    })

    socket.on('user_joined', ({ name }) => {
      setMessages(prev => [...prev, { _id: Date.now(), type: 'event', text: `${name} joined the session`, sentAt: new Date() }])
    })

    socket.on('user_left', ({ name }) => {
      setMessages(prev => [...prev, { _id: Date.now() + 1, type: 'event', text: `${name} left the session`, sentAt: new Date() }])
    })

    return () => {
      socket.off('message_history')
      socket.off('new_message')
      socket.off('user_joined')
      socket.off('user_left')
      socket.off('connect')
      socket.off('disconnect')
    }
  }, [socket, roomId, clearUnread])

  /* ── Auto-scroll ── */
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  /* ── Close dropdowns on outside click ── */
  useEffect(() => {
    function handler(e) {
      if (!e.target.closest('[data-emoji]'))   setShowEmoji(false)
      if (!e.target.closest('[data-members]')) setShowMembers(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  /* ── Send message ── */
  function sendMessage() {
    const text = input.trim()
    if (!text || !socket || !roomId) return
    socket.emit('send_message', {
      roomId,
      text:  codeMode ? '' : text,
      code:  codeMode ? text : null,
    })
    setInput('')
    setCodeMode(false)
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() }
  }

  function insertMath() {
    setInput(p => p + ' $\\Delta S = \\int dQ/T$ ')
    inputRef.current?.focus()
  }

  /* ── Group messages ── */
  function shouldShowAvatar(idx) {
    if (idx === 0) return true
    const prev = messages[idx - 1]
    const curr = messages[idx]
    if (prev.type === 'event' || curr.type === 'event') return true
    return prev.sender?._id !== curr.sender?._id
  }

  const today = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })

  return (
    <div className="h-screen bg-[#f8f9fa] flex flex-col overflow-hidden">
      <DashboardNav />
      <div className="flex flex-1 overflow-hidden">
        <RoomSidebar activeLabel="Chat" room={room} />

        <main className="flex-1 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="px-6 py-4 bg-white border-b border-gray-100 flex items-center justify-between flex-shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#f0faf9] flex items-center justify-center">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2a9d8f" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                </svg>
              </div>
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h1 className="text-base font-extrabold text-[#1a1a2e]">{roomName}</h1>
                  {roomCode && (
                    <span onClick={() => navigator.clipboard.writeText(roomCode)} title="Click to copy"
                      className="text-[0.65rem] font-mono font-bold text-[#2a9d8f] bg-[#f0faf9] border border-[#c8e6e2] px-2 py-0.5 rounded-md tracking-wider cursor-pointer hover:bg-[#2a9d8f]/10 transition-colors">
                      {roomCode}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className={`w-1.5 h-1.5 rounded-full ${connected ? 'bg-green-400' : 'bg-gray-300'}`} />
                  <p className="text-[0.65rem] text-gray-400">
                    {connected ? <span className="text-green-500 font-semibold">Connected</span> : 'Connecting…'}
                    {' · '}{members.length} members
                  </p>
                </div>
              </div>
            </div>

            <div data-members className="relative">
              <button onClick={() => setShowMembers(v => !v)} className="flex -space-x-2 hover:opacity-80 transition-opacity">
                {members.slice(0, 3).map((m, i) => (
                  <div key={m._id || i} className="w-8 h-8 rounded-full border-2 border-white flex items-center justify-center text-white text-[0.6rem] font-bold" style={{ background: avatarColor(m.name) }}>
                    {initials(m.name)}
                  </div>
                ))}
                {members.length > 3 && (
                  <div className="w-8 h-8 rounded-full border-2 border-white bg-gray-200 flex items-center justify-center text-[0.6rem] font-bold text-gray-600">+{members.length - 3}</div>
                )}
              </button>
              {showMembers && <MembersPanel members={members} onClose={() => setShowMembers(false)} />}
            </div>
          </div>

          {/* Date divider */}
          <div className="flex justify-center py-4 flex-shrink-0">
            <span className="text-[0.65rem] font-medium text-gray-400 bg-gray-100 rounded-full px-3 py-1">{today}</span>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-6 pb-4 flex flex-col">
            {messages.length === 0 && (
              <div className="flex-1 flex items-center justify-center">
                <p className="text-sm text-gray-300">No messages yet. Say hello! 👋</p>
              </div>
            )}
            {messages.map((msg, idx) => (
              <MessageBubble
                key={msg._id || idx}
                msg={msg}
                isSelf={msg.sender?._id?.toString() === user?._id?.toString()}
                showAvatar={shouldShowAvatar(idx)}
              />
            ))}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="px-6 py-4 bg-white border-t border-gray-100 flex-shrink-0">
            <div className={`border rounded-2xl overflow-hidden transition-colors ${codeMode ? 'border-[#2a9d8f] ring-1 ring-[#2a9d8f]/30' : 'border-gray-200'}`}>
              <textarea ref={inputRef} value={input} onChange={e => setInput(e.target.value)} onKeyDown={handleKeyDown}
                rows={codeMode ? 4 : 1}
                placeholder={codeMode ? 'Paste your code here…' : 'Discuss your findings...'}
                className={`w-full px-4 pt-3 pb-1 text-sm outline-none resize-none bg-white text-[#1a1a2e] placeholder-gray-400 ${codeMode ? 'font-mono text-xs' : ''}`}
              />
              <div className="flex items-center justify-between px-3 pb-3 pt-1">
                <div className="flex items-center gap-1">
                  {/* Emoji */}
                  <div data-emoji className="relative">
                    <button ref={emojiBtnRef} onClick={() => setShowEmoji(v => !v)}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:bg-gray-100 hover:text-[#2a9d8f] transition-colors">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/>
                        <line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/>
                      </svg>
                    </button>
                    {showEmoji && <EmojiPicker anchorRef={emojiBtnRef} onPick={e => setInput(p => p + e)} onClose={() => setShowEmoji(false)} />}
                  </div>
                  {/* Code toggle */}
                  <button onClick={() => { setCodeMode(v => !v); inputRef.current?.focus() }}
                    className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${codeMode ? 'bg-[#f0faf9] text-[#2a9d8f]' : 'text-gray-400 hover:bg-gray-100 hover:text-[#2a9d8f]'}`}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>
                    </svg>
                  </button>
                  {/* Math */}
                  <button onClick={insertMath}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:bg-gray-100 hover:text-[#2a9d8f] transition-colors">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="19" y1="5" x2="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>
                    </svg>
                  </button>
                  {codeMode && <span className="text-[0.6rem] text-[#2a9d8f] font-semibold ml-1">Code mode</span>}
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[0.6rem] text-gray-300 hidden sm:block">Markdown is supported</span>
                  <button onClick={sendMessage} disabled={!input.trim() || !connected}
                    className="w-9 h-9 rounded-xl bg-[#1a3a35] flex items-center justify-center text-white hover:bg-[#2a9d8f] transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <footer className="px-6 py-3 border-t border-gray-100 flex items-center justify-between flex-shrink-0">
            <div className="flex items-center gap-2.5">
              <Logo size={18} />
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
    </div>
  )
}
