const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'
const BASE = `${BASE_URL}/api/rooms`

function authHeaders(token) {
  return { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }
}

export async function apiCreateRoom(token, { name, subject }) {
  const res  = await fetch(BASE, {
    method:  'POST',
    headers: authHeaders(token),
    body:    JSON.stringify({ name, subject }),
  })
  const data = await res.json()
  if (!res.ok) throw data
  return data.room
}

export async function apiJoinRoom(token, code) {
  const res  = await fetch(`${BASE}/join`, {
    method:  'POST',
    headers: authHeaders(token),
    body:    JSON.stringify({ code }),
  })
  const data = await res.json()
  if (!res.ok) throw data
  return data.room
}

export async function apiGetMyRooms(token) {
  const res  = await fetch(`${BASE}/my`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  const data = await res.json()
  if (!res.ok) throw data
  return data.rooms
}

/* ── Task API ── */
export async function apiGetTasks(token, roomId) {
  const res  = await fetch(`${BASE}/${roomId}/tasks`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  const data = await res.json()
  if (!res.ok) throw data
  return data.tasks
}

export async function apiCreateTask(token, roomId, task) {
  const res  = await fetch(`${BASE}/${roomId}/tasks`, {
    method:  'POST',
    headers: authHeaders(token),
    body:    JSON.stringify(task),
  })
  const data = await res.json()
  if (!res.ok) throw data
  return data.task
}

export async function apiUpdateTask(token, roomId, taskId, updates) {
  const res  = await fetch(`${BASE}/${roomId}/tasks/${taskId}`, {
    method:  'PATCH',
    headers: authHeaders(token),
    body:    JSON.stringify(updates),
  })
  const data = await res.json()
  if (!res.ok) throw data
  return data.task
}

export async function apiDeleteTask(token, roomId, taskId) {
  const res  = await fetch(`${BASE}/${roomId}/tasks/${taskId}`, {
    method:  'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  })
  const data = await res.json()
  if (!res.ok) throw data
  return data
}

/* ── File API ── */
export async function apiGetFiles(token, roomId) {
  const res  = await fetch(`${BASE}/${roomId}/files`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  const data = await res.json()
  if (!res.ok) throw data
  return data.files
}

export async function apiUploadFile(token, roomId, file) {
  const form = new FormData()
  form.append('file', file)
  const res  = await fetch(`${BASE}/${roomId}/files`, {
    method:  'POST',
    headers: { Authorization: `Bearer ${token}` },
    body:    form,
  })
  const data = await res.json()
  if (!res.ok) throw data
  return data.file
}

export async function apiTogglePin(token, roomId, fileId) {
  const res  = await fetch(`${BASE}/${roomId}/files/${fileId}/pin`, {
    method:  'PATCH',
    headers: { Authorization: `Bearer ${token}` },
  })
  const data = await res.json()
  if (!res.ok) throw data
  return data.file
}

export async function apiDeleteFile(token, roomId, fileId) {
  const res  = await fetch(`${BASE}/${roomId}/files/${fileId}`, {
    method:  'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  })
  const data = await res.json()
  if (!res.ok) throw data
  return data
}

/* ── Quiz API ── */
export async function apiGetQuizzes(token, roomId) {
  const res  = await fetch(`${BASE}/${roomId}/quizzes`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  const data = await res.json()
  if (!res.ok) throw data
  return data.quizzes
}

export async function apiCreateQuiz(token, roomId, payload) {
  const res  = await fetch(`${BASE}/${roomId}/quizzes`, {
    method:  'POST',
    headers: authHeaders(token),
    body:    JSON.stringify(payload),
  })
  const data = await res.json()
  if (!res.ok) throw data
  return data.quiz
}

export async function apiSubmitQuiz(token, roomId, quizId, answers) {
  const res  = await fetch(`${BASE}/${roomId}/quizzes/${quizId}/submit`, {
    method:  'POST',
    headers: authHeaders(token),
    body:    JSON.stringify({ answers }),
  })
  const data = await res.json()
  if (!res.ok) throw data
  return data
}

export async function apiDeleteQuiz(token, roomId, quizId) {
  const res  = await fetch(`${BASE}/${roomId}/quizzes/${quizId}`, {
    method:  'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  })
  const data = await res.json()
  if (!res.ok) throw data
  return data
}
