import { Routes, Route, Navigate } from 'react-router-dom'
import Landing        from './pages/Landing'
import LoginPage      from './pages/LoginPage'
import RegisterPage   from './pages/RegisterPage'
import DashboardPage  from './pages/DashboardPage'
import StudyRoomsPage from './pages/StudyRoomsPage'
import RoomPage       from './pages/RoomPage'
import ResourceHubPage from './pages/ResourceHubPage'
import RoomChatPage   from './pages/RoomChatPage'
import AccountPage    from './pages/AccountPage'
import QuizzesPage    from './pages/QuizzesPage'
import PrivateRoute   from './components/PrivateRoute'

function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/"         element={<Landing />} />
      <Route path="/login"    element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Protected */}
      <Route path="/dashboard"         element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
      <Route path="/account"           element={<PrivateRoute><AccountPage /></PrivateRoute>} />
      <Route path="/study-rooms"       element={<PrivateRoute><StudyRoomsPage /></PrivateRoute>} />
      <Route path="/room"              element={<PrivateRoute><RoomPage /></PrivateRoute>} />
      <Route path="/room/chat"         element={<PrivateRoute><RoomChatPage /></PrivateRoute>} />
      <Route path="/room/resource-hub" element={<PrivateRoute><ResourceHubPage /></PrivateRoute>} />
      <Route path="/room/quizzes"      element={<PrivateRoute><QuizzesPage /></PrivateRoute>} />

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
