import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import DashboardNav from './DashboardNav'
import RoomSidebar from './RoomSidebar'
import Logo from './Logo'
import { useAuth } from '../context/AuthContext'
import { apiGetQuizzes, apiCreateQuiz, apiSubmitQuiz, apiDeleteQuiz } from '../api/rooms'

/* ── Helpers ── */
function timeLeft(expiresAt) {
  const diff = new Date(expiresAt) - Date.now()
  if (diff <= 0) return 'Expired'
  const h = Math.floor(diff / 3600000)
  const m = Math.floor((diff % 3600000) / 60000)
  if (h >= 24) return `${Math.floor(h / 24)}d left`
  if (h > 0)   return `${h}h ${m}m left`
  return `${m}m left`
}
function isExpired(expiresAt) { return new Date(expiresAt) <= Date.now() }

/* ── Toast ── */
function Toast({ msg, type }) {
  if (!msg) return null
  return (
    <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-xl text-sm font-semibold ${type === 'error' ? 'bg-red-500 text-white' : 'bg-[#1a3a35] text-white'}`}>
      {type === 'error'
        ? <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        : <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>}
      {msg}
    </div>
  )
}

/* ── Create Quiz Modal ── */
function CreateQuizModal({ onClose, onCreate }) {
  const [title, setTitle]       = useState('')
  const [questions, setQuestions] = useState([
    { text: '', options: ['', '', '', ''], correct: 0 }
  ])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function addQuestion() {
    setQuestions(q => [...q, { text: '', options: ['', '', '', ''], correct: 0 }])
  }
  function removeQuestion(i) {
    setQuestions(q => q.filter((_, idx) => idx !== i))
  }
  function updateQuestion(i, field, val) {
    setQuestions(q => q.map((q2, idx) => idx === i ? { ...q2, [field]: val } : q2))
  }
  function updateOption(qi, oi, val) {
    setQuestions(q => q.map((q2, idx) => idx === qi
      ? { ...q2, options: q2.options.map((o, j) => j === oi ? val : o) }
      : q2))
  }

  async function handleCreate() {
    if (!title.trim()) { setError('Quiz title is required'); return }
    for (const [i, q] of questions.entries()) {
      if (!q.text.trim())                           { setError(`Q${i+1}: question text required`); return }
      if (q.options.some(o => !o.trim()))           { setError(`Q${i+1}: all 4 options required`); return }
    }
    setError(''); setLoading(true)
    try {
      await onCreate({ title, questions })
      onClose()
    } catch (e) {
      setError(e.message || 'Failed to create quiz')
    } finally { setLoading(false) }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 flex-shrink-0">
          <h2 className="text-base font-bold text-[#1a1a2e]">Create Quiz</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-5">
          {/* Title */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-[#1a1a2e]">Quiz Title <span className="text-red-400">*</span></label>
            <input autoFocus type="text" value={title} onChange={e => setTitle(e.target.value)}
              placeholder="e.g. Thermodynamics Basics"
              className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#2a9d8f] focus:ring-1 focus:ring-[#2a9d8f] bg-gray-50" />
          </div>

          {/* Questions */}
          {questions.map((q, qi) => (
            <div key={qi} className="border border-gray-100 rounded-2xl p-4 flex flex-col gap-3 bg-gray-50/50">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#1a1a2e]">Question {qi + 1}</span>
                {questions.length > 1 && (
                  <button onClick={() => removeQuestion(qi)} className="text-xs text-red-400 hover:text-red-600 font-semibold">Remove</button>
                )}
              </div>
              <input type="text" value={q.text} onChange={e => updateQuestion(qi, 'text', e.target.value)}
                placeholder="Enter your question…"
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#2a9d8f] focus:ring-1 focus:ring-[#2a9d8f] bg-white" />
              <div className="grid grid-cols-2 gap-2">
                {q.options.map((opt, oi) => (
                  <div key={oi} className={`flex items-center gap-2 border rounded-lg px-3 py-2 transition-all ${q.correct === oi ? 'border-[#2a9d8f] bg-[#f0faf9]' : 'border-gray-200 bg-white'}`}>
                    <button
                      type="button"
                      onClick={() => updateQuestion(qi, 'correct', oi)}
                      className={`w-4 h-4 rounded-full border-2 flex-shrink-0 transition-colors ${q.correct === oi ? 'border-[#2a9d8f] bg-[#2a9d8f]' : 'border-gray-300'}`}
                      title="Mark as correct"
                    />
                    <input type="text" value={opt} onChange={e => updateOption(qi, oi, e.target.value)}
                      placeholder={`Option ${oi + 1}`}
                      className="flex-1 text-xs outline-none bg-transparent placeholder-gray-400" />
                  </div>
                ))}
              </div>
              <p className="text-[0.6rem] text-gray-400">Click the circle to mark the correct answer</p>
            </div>
          ))}

          <button onClick={addQuestion}
            className="flex items-center justify-center gap-2 border-2 border-dashed border-gray-200 rounded-xl py-2.5 text-sm text-gray-400 hover:border-[#2a9d8f] hover:text-[#2a9d8f] transition-colors">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Add Question
          </button>

          {error && <p className="text-xs text-red-500 font-medium">{error}</p>}
        </div>
        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 flex-shrink-0">
          <button onClick={handleCreate} disabled={loading}
            className="w-full bg-[#1a3a35] text-white text-sm font-semibold py-2.5 rounded-xl hover:bg-[#2a9d8f] transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
            {loading
              ? <><svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>Creating…</>
              : <>Publish Quiz <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg></>}
          </button>
        </div>
      </div>
    </div>
  )
}

/* ── Take Quiz Modal ── */
function TakeQuizModal({ quiz, onClose, onSubmit }) {
  const [answers, setAnswers] = useState(Array(quiz.questions.length).fill(null))
  const [submitted, setSubmitted] = useState(quiz.attempted)
  const [result, setResult]   = useState(quiz.attempted ? { score: quiz.myScore, total: quiz.totalQ } : null)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')

  const allAnswered = answers.every(a => a !== null)

  async function handleSubmit() {
    if (!allAnswered) { setError('Please answer all questions'); return }
    setLoading(true); setError('')
    try {
      const res = await onSubmit(quiz._id, answers)
      setResult({ score: res.score, total: res.total })
      setSubmitted(true)
    } catch (e) {
      setError(e.message || 'Submission failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between px-6 py-4 border-b border-gray-100 flex-shrink-0">
          <div>
            <h2 className="text-base font-bold text-[#1a1a2e]">{quiz.title}</h2>
            <p className="text-xs text-gray-400 mt-0.5">{quiz.totalQ} questions · by {quiz.createdBy?.name}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 flex-shrink-0">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-5">
          {/* Score result */}
          {submitted && result && (
            <div className="bg-[#f0faf9] border border-[#c8e6e2] rounded-2xl p-5 text-center">
              <p className="text-sm font-semibold text-gray-500 mb-1">Your Score</p>
              <p className="text-4xl font-extrabold text-[#1a1a2e]">
                {result.score}<span className="text-xl text-gray-400">/{result.total}</span>
              </p>
              <p className="text-sm text-[#2a9d8f] font-semibold mt-1">
                {Math.round((result.score / result.total) * 100)}%
              </p>
            </div>
          )}

          {/* Questions */}
          {quiz.questions.map((q, qi) => (
            <div key={q._id || qi} className="flex flex-col gap-3">
              <p className="text-sm font-semibold text-[#1a1a2e]">
                <span className="text-[#2a9d8f] mr-1.5">Q{qi + 1}.</span>{q.text}
              </p>
              <div className="grid grid-cols-2 gap-2">
                {q.options.map((opt, oi) => {
                  const isSelected = answers[qi] === oi
                  const isCorrect  = submitted && q.correct === oi
                  const isWrong    = submitted && isSelected && q.correct !== oi
                  return (
                    <button key={oi} disabled={submitted}
                      onClick={() => setAnswers(a => a.map((v, i) => i === qi ? oi : v))}
                      className={`text-left px-4 py-3 rounded-xl border text-sm font-medium transition-all ${
                        isCorrect ? 'bg-green-50 border-green-400 text-green-700' :
                        isWrong   ? 'bg-red-50 border-red-400 text-red-600 line-through' :
                        isSelected ? 'bg-[#f0faf9] border-[#2a9d8f] text-[#1a1a2e]' :
                        'bg-gray-50 border-gray-200 text-gray-600 hover:border-gray-300 disabled:cursor-default'
                      }`}>
                      <span className="mr-2 text-xs font-bold text-gray-400">{['A','B','C','D'][oi]}</span>
                      {opt}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}

          {error && <p className="text-xs text-red-500 font-medium">{error}</p>}
        </div>

        {!submitted && (
          <div className="px-6 py-4 border-t border-gray-100 flex-shrink-0">
            <button onClick={handleSubmit} disabled={!allAnswered || loading}
              className="w-full bg-[#1a3a35] text-white text-sm font-semibold py-2.5 rounded-xl hover:bg-[#2a9d8f] transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
              {loading
                ? <><svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>Submitting…</>
                : 'Submit Answers'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

/* ── Quiz Card ── */
function QuizCard({ quiz, userId, onTake, onDelete }) {
  const expired   = isExpired(quiz.expiresAt)
  const attempted = quiz.attempted

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 flex flex-col gap-3 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-bold text-[#1a1a2e] truncate">{quiz.title}</h3>
          <p className="text-xs text-gray-400 mt-0.5">By {quiz.createdBy?.name} · {quiz.totalQ} questions</p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {/* Time badge */}
          <span className={`text-[0.6rem] font-semibold px-2 py-0.5 rounded-full ${expired ? 'bg-gray-100 text-gray-400' : 'bg-amber-50 text-amber-600'}`}>
            {timeLeft(quiz.expiresAt)}
          </span>
          {/* Delete (creator only) */}
          {quiz.createdBy?._id?.toString() === userId && (
            <button onClick={() => onDelete(quiz._id)} className="text-gray-300 hover:text-red-500 transition-colors" title="Delete quiz">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                <path d="M10 11v6"/><path d="M14 11v6"/>
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Score if attempted */}
      {attempted && (
        <div className="flex items-center gap-2 bg-[#f0faf9] border border-[#c8e6e2] rounded-xl px-3 py-2">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#2a9d8f" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          <span className="text-xs font-semibold text-[#2a9d8f]">
            Completed · {quiz.myScore}/{quiz.totalQ} ({Math.round((quiz.myScore / quiz.totalQ) * 100)}%)
          </span>
        </div>
      )}

      {/* Action */}
      <button
        onClick={() => onTake(quiz)}
        className={`w-full py-2 rounded-xl text-sm font-semibold transition-colors ${
          expired
            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
            : attempted
              ? 'bg-gray-50 border border-gray-200 text-gray-600 hover:bg-gray-100'
              : 'bg-[#1a3a35] text-white hover:bg-[#2a9d8f]'
        }`}
        disabled={expired}
      >
        {expired ? 'Expired' : attempted ? 'View Results' : 'Take Quiz'}
      </button>
    </div>
  )
}

/* ── Leaderboard panel ── */
function Leaderboard({ quizzes }) {
  // Aggregate scores across all quizzes per user
  const scores = {}
  quizzes.forEach(quiz => {
    quiz.leaderboard?.forEach(entry => {
      if (!scores[entry.name]) scores[entry.name] = { name: entry.name, total: 0, attempted: 0 }
      scores[entry.name].total     += entry.score
      scores[entry.name].attempted += 1
    })
  })
  const sorted = Object.values(scores).sort((a, b) => b.total - a.total)

  const AVATAR_BG = ['#1a3a35','#2a9d8f','#e76f51','#f4a261','#6c63ff','#57c785']
  function avatarColor(name = '') {
    let h = 0; for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h)
    return AVATAR_BG[Math.abs(h) % AVATAR_BG.length]
  }
  function initials(name = '') { return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || '?' }

  const medals = ['🥇','🥈','🥉']

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
      <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-2">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f4a261" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/>
          <path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/>
          <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/>
          <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>
        </svg>
        <h3 className="text-sm font-bold text-[#1a1a2e]">Leaderboard</h3>
      </div>
      {sorted.length === 0 ? (
        <p className="text-xs text-gray-400 text-center py-6">No attempts yet</p>
      ) : (
        <div className="divide-y divide-gray-50">
          {sorted.map((entry, i) => (
            <div key={entry.name} className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors">
              <span className="text-base w-5 text-center flex-shrink-0">
                {medals[i] || <span className="text-xs font-bold text-gray-400">{i + 1}</span>}
              </span>
              <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[0.55rem] font-bold flex-shrink-0" style={{ background: avatarColor(entry.name) }}>
                {initials(entry.name)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-[#1a1a2e] truncate">{entry.name}</p>
                <p className="text-[0.6rem] text-gray-400">{entry.attempted} quiz{entry.attempted !== 1 ? 'zes' : ''} taken</p>
              </div>
              <span className="text-sm font-extrabold text-[#2a9d8f]">{entry.total}pts</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

/* ── Main Quizzes component ── */
export default function Quizzes() {
  const location          = useLocation()
  const { user, token }   = useAuth()
  const room    = location.state?.room
  const roomId  = room?._id?.toString?.() || room?._id
  const roomName = room?.name || 'Study Group'
  const roomCode = room?.code || null

  const [quizzes, setQuizzes]       = useState([])
  const [loading, setLoading]       = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [activeQuiz, setActiveQuiz] = useState(null)
  const [toast, setToast]           = useState({ msg: '', type: '' })

  function showToast(msg, type = 'success') {
    setToast({ msg, type })
    setTimeout(() => setToast({ msg: '', type: '' }), 3500)
  }

  useEffect(() => {
    if (!roomId) { setLoading(false); return }
    apiGetQuizzes(token, roomId)
      .then(setQuizzes)
      .catch(() => showToast('Failed to load quizzes', 'error'))
      .finally(() => setLoading(false))
  }, [roomId, token])

  async function handleCreate(payload) {
    const quiz = await apiCreateQuiz(token, roomId, payload)
    setQuizzes(prev => [quiz, ...prev])
    showToast('Quiz published!')
  }

  async function handleSubmit(quizId, answers) {
    const res = await apiSubmitQuiz(token, roomId, quizId, answers)
    // Refresh the quiz list to update leaderboard + attempted state
    setQuizzes(prev => prev.map(q => q._id === quizId ? res.quiz : q))
    return res
  }

  async function handleDelete(quizId) {
    try {
      await apiDeleteQuiz(token, roomId, quizId)
      setQuizzes(prev => prev.filter(q => q._id !== quizId))
      showToast('Quiz deleted')
    } catch (e) {
      showToast(e.message || 'Delete failed', 'error')
    }
  }

  return (
    <div className="h-screen bg-[#f8f9fa] flex flex-col overflow-hidden">
      <DashboardNav />
      <div className="flex flex-1 overflow-hidden">
        <RoomSidebar activeLabel="Quizzes" room={room} />

        <main className="flex-1 flex flex-col overflow-auto">
          {/* Header */}
          <div className="px-8 py-6 border-b border-gray-100 bg-white flex items-start justify-between flex-shrink-0">
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl font-extrabold text-[#1a1a2e]">Quizzes</h1>
                {roomCode && (
                  <span onClick={() => navigator.clipboard.writeText(roomCode)} title="Click to copy"
                    className="text-[0.65rem] font-mono font-bold text-[#2a9d8f] bg-[#f0faf9] border border-[#c8e6e2] px-2.5 py-0.5 rounded-md tracking-wider cursor-pointer hover:bg-[#2a9d8f]/10 transition-colors">
                    {roomCode}
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-400 mt-0.5">
                Room quizzes for <span className="font-semibold text-[#1a1a2e]">{roomName}</span> · Auto-expire after 2 days
              </p>
            </div>
            <button onClick={() => setShowCreate(true)}
              className="flex items-center gap-2 bg-[#1a3a35] text-white text-sm font-semibold px-4 py-2 rounded-xl hover:bg-[#2a9d8f] transition-colors">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Create Quiz
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 p-8 overflow-auto">
            {loading ? (
              <div className="flex items-center justify-center h-40">
                <svg className="animate-spin text-[#2a9d8f]" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
                </svg>
              </div>
            ) : (
              <div className="flex gap-6">
                {/* Quiz list */}
                <div className="flex-1 flex flex-col gap-4">
                  {quizzes.length === 0 ? (
                    <div className="bg-white rounded-2xl border-2 border-dashed border-gray-200 p-12 flex flex-col items-center gap-3 text-center">
                      <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center">
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                          <circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>
                        </svg>
                      </div>
                      <p className="text-sm font-semibold text-gray-400">No quizzes yet</p>
                      <p className="text-xs text-gray-300">Click "Create Quiz" to add the first one</p>
                    </div>
                  ) : (
                    quizzes.map(quiz => (
                      <QuizCard
                        key={quiz._id}
                        quiz={quiz}
                        userId={user?._id}
                        onTake={setActiveQuiz}
                        onDelete={handleDelete}
                      />
                    ))
                  )}
                </div>

                {/* Leaderboard sidebar */}
                <div className="w-64 flex-shrink-0">
                  <Leaderboard quizzes={quizzes} />
                </div>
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
      {showCreate && (
        <CreateQuizModal onClose={() => setShowCreate(false)} onCreate={handleCreate} />
      )}
      {activeQuiz && (
        <TakeQuizModal
          quiz={activeQuiz}
          onClose={() => setActiveQuiz(null)}
          onSubmit={handleSubmit}
        />
      )}

      <Toast msg={toast.msg} type={toast.type} />
    </div>
  )
}
