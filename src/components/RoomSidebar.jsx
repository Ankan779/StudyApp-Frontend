import { useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useRoom } from '../context/RoomContext'
import { useSocket } from '../context/SocketContext'

const NAV_ITEMS = [
  {
    icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>,
    label: 'Chat',        path: '/room/chat',
  },
  {
    icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>,
    label: 'Task Board',  path: '/room',
  },
  {
    icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>,
    label: 'Resource Hub', path: '/room/resource-hub',
  },
  {
    icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>,
    label: 'Quizzes',     path: '/room/quizzes',
  },
]

export default function RoomSidebar({ activeLabel, room }) {
  const navigate                                    = useNavigate()
  const { pathname }                                = useLocation()
  const { enterRoom, leaveRoom, hasUnread, markUnread, clearUnread } = useRoom()
  const { socket }                                  = useSocket()

  // Register room in context on mount
  useEffect(() => {
    if (room) enterRoom(room)
  }, [room]) // eslint-disable-line react-hooks/exhaustive-deps

  // Clear unread when user is on the chat page
  useEffect(() => {
    if (pathname === '/room/chat') clearUnread()
  }, [pathname, clearUnread])

  // Listen for unread_message events from socket
  useEffect(() => {
    if (!socket) return
    function handler({ roomId }) {
      // Only mark unread if user is NOT currently on the chat page
      if (pathname !== '/room/chat') markUnread()
    }
    socket.on('unread_message', handler)
    return () => socket.off('unread_message', handler)
  }, [socket, pathname, markUnread])

  function handleLeave() {
    if (socket && room?._id) socket.emit('leave_room', room._id)
    leaveRoom()
    navigate('/dashboard')
  }

  const roomName = room?.name || 'Study Room'

  return (
    <aside className="w-52 bg-white border-r border-gray-100 flex flex-col p-4 gap-1 flex-shrink-0 sticky top-14 h-[calc(100vh-56px)] overflow-y-auto">

      {/* Room header */}
      <div className="flex items-center gap-2.5 px-2 py-3 mb-2">
        <div className="w-8 h-8 rounded-lg bg-[#1a3a35] flex items-center justify-center flex-shrink-0">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/>
            <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
          </svg>
        </div>
        <div className="min-w-0">
          <p className="text-xs font-bold text-[#1a1a2e] truncate">{roomName}</p>
          <div className="flex items-center gap-1 mt-0.5">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
            <p className="text-[0.6rem] text-[#2a9d8f] font-medium">Active Session</p>
          </div>
        </div>
      </div>

      {/* Nav items */}
      {NAV_ITEMS.map(item => {
        const isActive = item.label === activeLabel
        const showDot  = item.label === 'Chat' && hasUnread && !isActive

        return (
          <button
            key={item.label}
            onClick={() => {
              if (!item.path) return
              if (item.label === 'Chat') clearUnread()
              navigate(item.path, { state: { room } })
            }}
            className={`relative flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors w-full text-left ${
              isActive
                ? 'bg-[#f0faf9] text-[#1a1a2e] border border-[#c8e6e2]'
                : item.path
                  ? 'text-gray-500 hover:bg-gray-50 hover:text-[#1a1a2e]'
                  : 'text-gray-300 cursor-not-allowed'
            }`}
          >
            <span className="relative flex-shrink-0">
              {item.icon}
              {/* Red unread dot */}
              {showDot && (
                <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-red-500 border border-white" />
              )}
            </span>
            {item.label}
          </button>
        )
      })}

      {/* Leave Room */}
      <div className="mt-auto pt-4">
        <button
          onClick={handleLeave}
          className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border-2 border-red-100 text-red-500 text-sm font-semibold hover:bg-red-50 hover:border-red-300 transition-all"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
            <polyline points="16 17 21 12 16 7"/>
            <line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
          Leave Room
        </button>
      </div>
    </aside>
  )
}
