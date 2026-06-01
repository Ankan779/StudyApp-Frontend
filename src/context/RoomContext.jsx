import { createContext, useContext, useState, useCallback } from 'react'

const RoomContext = createContext(null)

export function RoomProvider({ children }) {
  const [activeRoom, setActiveRoom]   = useState(null)
  const [hasUnread,  setHasUnread]    = useState(false)

  const enterRoom  = useCallback((room) => setActiveRoom(room), [])
  const leaveRoom  = useCallback(() => { setActiveRoom(null); setHasUnread(false) }, [])
  const markUnread = useCallback(() => setHasUnread(true), [])
  const clearUnread = useCallback(() => setHasUnread(false), [])

  return (
    <RoomContext.Provider value={{ activeRoom, enterRoom, leaveRoom, hasUnread, markUnread, clearUnread }}>
      {children}
    </RoomContext.Provider>
  )
}

export function useRoom() {
  const ctx = useContext(RoomContext)
  if (!ctx) throw new Error('useRoom must be used inside <RoomProvider>')
  return ctx
}
