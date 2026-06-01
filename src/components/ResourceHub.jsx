import { useState, useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import DashboardNav from './DashboardNav'
import RoomSidebar from './RoomSidebar'
import Logo from './Logo'
import { useAuth } from '../context/AuthContext'
import { apiGetFiles, apiUploadFile, apiTogglePin, apiDeleteFile } from '../api/rooms'

/* ── Fix Cloudinary URL for non-image files ── */
function fixUrl(file) {
  if (!file?.url) return '#'
  let url = file.url
  
  // If it's a raw file but was accidentally stored under /image/upload/, fix the path
  if (file.resourceType === 'raw' && url.includes('/image/upload/')) {
    url = url.replace('/image/upload/', '/raw/upload/')
  }
  
  // For PDFs specifically: if stored as image, convert to raw and add proper handling
  if (file.format?.toLowerCase() === 'pdf') {
    if (url.includes('/image/upload/')) {
      url = url.replace('/image/upload/', '/raw/upload/')
    }
    // Add attachment flag to ensure browser treats it correctly
    if (!url.includes('fl_attachment')) {
      const separator = url.includes('?') ? '&' : '?'
      url = `${url}${separator}fl_attachment`
    }
  }
  
  return url
}

/* ── File type helpers ── */
function fileIcon(format, resourceType) {
  if (resourceType === 'image') return { bg: 'bg-purple-50', color: '#a855f7', type: 'IMG' }
  const f = (format || '').toLowerCase()
  if (f === 'pdf')  return { bg: 'bg-red-50',    color: '#ef4444', type: 'PDF' }
  if (['doc','docx'].includes(f)) return { bg: 'bg-blue-50', color: '#3b82f6', type: 'DOC' }
  if (['xls','xlsx'].includes(f)) return { bg: 'bg-green-50', color: '#22c55e', type: 'XLS' }
  if (['ppt','pptx'].includes(f)) return { bg: 'bg-orange-50', color: '#f97316', type: 'PPT' }
  if (['mp4','mov','avi'].includes(f)) return { bg: 'bg-pink-50', color: '#ec4899', type: 'VID' }
  return { bg: 'bg-gray-100', color: '#6b7280', type: f.toUpperCase().slice(0,4) || 'FILE' }
}

function formatSize(bytes) {
  if (!bytes) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function timeAgo(date) {
  if (!date) return ''
  const diff = Date.now() - new Date(date).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 1)  return 'just now'
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  return `${Math.floor(h / 24)}d ago`
}

/* ── Toast ── */
function Toast({ msg, type }) {
  if (!msg) return null
  return (
    <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3 rounded-2xl shadow-xl text-sm font-medium ${type === 'error' ? 'bg-red-500 text-white' : 'bg-[#1a3a35] text-white'}`}>
      {type === 'error'
        ? <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        : <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>}
      {msg}
    </div>
  )
}

/* ── Pinned card ── */
function PinnedFileCard({ file, onUnpin, onDelete }) {
  const { bg, color, type } = fileIcon(file.format, file.resourceType)
  const [menu, setMenu] = useState(false)
  const ref = useRef(null)
  useEffect(() => {
    function h(e) { if (ref.current && !ref.current.contains(e.target)) setMenu(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])

  return (
    <div className="relative rounded-2xl overflow-hidden border border-gray-100 shadow-sm bg-white flex-shrink-0 w-56 group">
      {/* Thumbnail area */}
      <div className={`h-32 ${bg} flex items-center justify-center relative`}>
        {file.resourceType === 'image' ? (
          <img src={file.url} alt={file.name} className="w-full h-full object-cover" />
        ) : (
          <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
            <line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>
          </svg>
        )}
        {/* Type badge */}
        <div className="absolute bottom-2 right-2 text-white text-[0.55rem] font-bold px-1.5 py-0.5 rounded" style={{ background: color }}>
          {type}
        </div>
        {/* Pinned badge */}
        <div className="absolute top-2 left-2 bg-[#1a3a35] text-white text-[0.55rem] font-bold px-2 py-0.5 rounded-full tracking-wide">
          PINNED
        </div>
        {/* Menu */}
        <div ref={ref} className="absolute top-2 right-2">
          <button type="button" onClick={() => setMenu(v => !v)} className="w-6 h-6 rounded-full bg-white/80 flex items-center justify-center text-gray-500 hover:bg-white opacity-0 group-hover:opacity-100 transition-opacity">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>
            </svg>
          </button>
          {menu && (
            <div className="absolute right-0 top-7 w-36 bg-white border border-gray-100 rounded-xl shadow-xl z-50 overflow-hidden">
              <a href={fixUrl(file)} target="_blank" rel="noreferrer" className="flex items-center gap-2 px-3 py-2.5 text-xs text-gray-600 hover:bg-gray-50">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                Open
              </a>
              <button type="button" onClick={() => { onUnpin(file._id); setMenu(false) }} className="w-full flex items-center gap-2 px-3 py-2.5 text-xs text-gray-600 hover:bg-gray-50 text-left">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="2" y1="2" x2="22" y2="22"/><path d="M9.5 9.5L3 21l9-3 9 3-6.5-11.5"/><path d="M12 3l1.5 4.5"/></svg>
                Unpin
              </button>
              <button type="button" onClick={() => { onDelete(file._id); setMenu(false) }} className="w-full flex items-center gap-2 px-3 py-2.5 text-xs text-red-500 hover:bg-red-50 text-left">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>
                Delete
              </button>
            </div>
          )}
        </div>
      </div>
      <div className="p-3">
        <p className="text-sm font-bold text-[#1a1a2e] truncate">{file.name}</p>
        <p className="text-[0.65rem] text-gray-400 mt-0.5">
          {file.uploadedBy?.name && `By ${file.uploadedBy.name}`}{file.size ? ` · ${formatSize(file.size)}` : ''}
        </p>
      </div>
    </div>
  )
}

/* ── Recent file row ── */
function FileRow({ file, onPin, onDelete }) {
  const { bg, color, type } = fileIcon(file.format, file.resourceType)
  const [menu, setMenu] = useState(false)
  const ref = useRef(null)
  useEffect(() => {
    function h(e) { if (ref.current && !ref.current.contains(e.target)) setMenu(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])

  return (
    <div className="flex items-center gap-4 px-4 py-3.5 hover:bg-gray-50 transition-colors group relative">
      <div className={`w-9 h-9 rounded-lg ${bg} flex items-center justify-center flex-shrink-0`}>
        <span className="text-[0.55rem] font-extrabold" style={{ color }}>{type}</span>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-[#1a1a2e] truncate">{file.name}</p>
        <p className="text-[0.65rem] text-gray-400 mt-0.5">
          {formatSize(file.size)}{file.uploadedBy?.name ? ` · ${file.uploadedBy.name}` : ''} · {timeAgo(file.uploadedAt)}
        </p>
      </div>
      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <a href={fixUrl(file)} target="_blank" rel="noreferrer"
          className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:bg-gray-200 hover:text-[#2a9d8f] transition-colors" title="Open">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
          </svg>
        </a>
        {/* Three-dot menu */}
        <div ref={ref} className="relative">
          <button type="button" onClick={() => setMenu(v => !v)}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:bg-gray-200 transition-colors">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>
            </svg>
          </button>
          {menu && (
            <div className="absolute right-0 top-8 w-36 bg-white border border-gray-100 rounded-xl shadow-xl z-50 overflow-hidden">
              <button type="button" onClick={() => { onPin(file._id); setMenu(false) }}
                className="w-full flex items-center gap-2 px-3 py-2.5 text-xs text-gray-600 hover:bg-gray-50 text-left">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 3l1.5 4.5H18l-4.5 3 1.5 4.5L12 12.5 7.5 15l1.5-4.5L4.5 7.5H9z"/>
                </svg>
                Pin file
              </button>
              <button type="button" onClick={() => { onDelete(file._id); setMenu(false) }}
                className="w-full flex items-center gap-2 px-3 py-2.5 text-xs text-red-500 hover:bg-red-50 text-left">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                  <path d="M10 11v6"/><path d="M14 11v6"/>
                </svg>
                Delete
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/* ── Main ResourceHub component ── */
export default function ResourceHub() {
  const location = useLocation()
  const { token, user } = useAuth()
  const room     = location.state?.room
  const roomId   = room?._id
  const roomName = room?.name || 'Study Group'
  const roomCode = room?.code || null

  const [files, setFiles]           = useState([])
  const [loading, setLoading]       = useState(true)
  const [uploading, setUploading]   = useState(false)
  const [toast, setToast]           = useState({ msg: '', type: '' })
  const fileInputRef = useRef(null)

  function showToast(msg, type = 'success') {
    setToast({ msg, type })
    setTimeout(() => setToast({ msg: '', type: '' }), 3000)
  }

  /* ── Load files ── */
  useEffect(() => {
    if (!roomId) { setLoading(false); return }
    apiGetFiles(token, roomId)
      .then(setFiles)
      .catch(() => showToast('Failed to load files', 'error'))
      .finally(() => setLoading(false))
  }, [roomId, token])

  /* ── Upload ── */
  async function handleUpload(e) {
    const file = e.target.files?.[0]
    if (!file || !roomId) return
    setUploading(true)
    try {
      const saved = await apiUploadFile(token, roomId, file)
      setFiles(prev => [saved, ...prev])
      showToast(`"${file.name}" uploaded`)
    } catch (err) {
      showToast(err.message || 'Upload failed', 'error')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  /* ── Pin / Unpin ── */
  async function handlePin(fileId) {
    const file = files.find(f => f._id === fileId)
    const pinnedCount = files.filter(f => f.pinned).length
    if (!file.pinned && pinnedCount >= 3) {
      showToast('Max 3 files can be pinned. Unpin one first.', 'error'); return
    }
    try {
      const updated = await apiTogglePin(token, roomId, fileId)
      setFiles(prev => prev.map(f => f._id === fileId ? { ...f, pinned: updated.pinned } : f))
      showToast(updated.pinned ? 'File pinned' : 'File unpinned')
    } catch (err) {
      showToast(err.message || 'Failed to update pin', 'error')
    }
  }

  /* ── Delete ── */
  async function handleDelete(fileId) {
    try {
      await apiDeleteFile(token, roomId, fileId)
      setFiles(prev => prev.filter(f => f._id !== fileId))
      showToast('File deleted')
    } catch (err) {
      showToast(err.message || 'Delete failed', 'error')
    }
  }

  const pinned  = files.filter(f => f.pinned)
  const recent  = files.filter(f => !f.pinned)

  return (
    <div className="h-screen bg-[#f8f9fa] flex flex-col overflow-hidden">
      <DashboardNav />
      <div className="flex flex-1 overflow-hidden">
        <RoomSidebar activeLabel="Resource Hub" room={room} />

        <main className="flex-1 flex flex-col overflow-auto">
          {/* Header */}
          <div className="px-8 py-6 border-b border-gray-100 bg-white flex items-start justify-between flex-shrink-0">
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl font-extrabold text-[#1a1a2e]">Resource Hub</h1>
                {roomCode && (
                  <span onClick={() => navigator.clipboard.writeText(roomCode)} title="Click to copy"
                    className="text-[0.65rem] font-mono font-bold text-[#2a9d8f] bg-[#f0faf9] border border-[#c8e6e2] px-2.5 py-0.5 rounded-md tracking-wider cursor-pointer hover:bg-[#2a9d8f]/10 transition-colors">
                    {roomCode}
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-400 mt-0.5">
                Shared materials for the <span className="font-semibold text-[#1a1a2e]">{roomName}</span> study group.
              </p>
            </div>
            <button onClick={() => fileInputRef.current?.click()} disabled={uploading}
              className="flex items-center gap-2 bg-[#1a3a35] text-white rounded-xl px-4 py-2 text-sm font-semibold hover:bg-[#2a9d8f] transition-colors disabled:opacity-60">
              {uploading
                ? <svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
                : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>}
              {uploading ? 'Uploading…' : 'Upload'}
            </button>
            <input ref={fileInputRef} type="file" className="hidden" onChange={handleUpload} />
          </div>

          <div className="flex-1 px-8 py-6 flex flex-col gap-8 overflow-auto">

            {loading ? (
              <div className="flex items-center justify-center h-40">
                <svg className="animate-spin text-[#2a9d8f]" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
                </svg>
              </div>
            ) : (
              <>
                {/* Pinned section */}
                {pinned.length > 0 && (
                  <section>
                    <div className="flex items-center gap-2 mb-3">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#2a9d8f" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 3l1.5 4.5H18l-4.5 3 1.5 4.5L12 12.5 7.5 15l1.5-4.5L4.5 7.5H9z"/>
                      </svg>
                      <h2 className="text-sm font-bold text-[#1a1a2e]">Pinned</h2>
                      <span className="text-xs text-gray-400">{pinned.length}/3</span>
                    </div>
                    <div className="flex gap-5 overflow-x-auto pb-1">
                      {pinned.map(f => (
                        <PinnedFileCard key={f._id} file={f} onUnpin={handlePin} onDelete={handleDelete} />
                      ))}
                    </div>
                  </section>
                )}

                {/* All files */}
                <section>
                  <h2 className="text-base font-bold text-[#1a1a2e] mb-3">
                    {recent.length > 0 ? 'All Files' : files.length === 0 ? 'No files yet' : 'All Files'}
                  </h2>
                  {recent.length > 0 ? (
                    <div className="bg-white rounded-2xl border border-gray-100 divide-y divide-gray-50 overflow-visible">
                      {recent.map(f => (
                        <FileRow key={f._id} file={f} onPin={handlePin} onDelete={handleDelete} />
                      ))}
                    </div>
                  ) : files.length === 0 ? (
                    <div className="bg-white rounded-2xl border-2 border-dashed border-gray-200 p-12 flex flex-col items-center gap-3 text-center">
                      <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center">
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                          <polyline points="14 2 14 8 20 8"/>
                        </svg>
                      </div>
                      <p className="text-sm font-semibold text-gray-400">No files uploaded yet</p>
                      <p className="text-xs text-gray-300">Click Upload to share files with your group</p>
                    </div>
                  ) : null}
                </section>
              </>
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
      <Toast msg={toast.msg} type={toast.type} />
    </div>
  )
}
