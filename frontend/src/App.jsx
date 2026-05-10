import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useAuthStore } from './store/auth.store'
import { useTheme } from './context/ThemeContext'
import Login from './pages/Login'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'
import Home from './pages/Home'
import Profile from './pages/Profile'
import GroupDashboard from './pages/GroupDashboard'
import AddExpense from './pages/AddExpense'
import Balances from './pages/Balances'
import Settle from './pages/Settle'
import SettleSuccess from './pages/SettleSuccess'
import SettleFailed from './pages/SettleFailed'
import Notifications from './pages/Notifications'
import Settings from './pages/Settings'
import Chat from './pages/Chat'
import Chats from './pages/Chats'
import Friends from './pages/Friends'
import DMChat from './pages/DMChat'
import Reports from './pages/Reports'

function PrivateRoute({ children }) {
  const isAuthenticated = useAuthStore(s => s.isAuthenticated)
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return children
}

function PublicRoute({ children }) {
  const isAuthenticated = useAuthStore(s => s.isAuthenticated)
  if (isAuthenticated) return <Navigate to="/" replace />
  return children
}

export default function App() {
  const { dark } = useTheme()
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: dark ? '#1a1a2e' : '#ffffff',
            color: dark ? '#F9FAFB' : '#111827',
            border: dark ? '1px solid rgba(255,255,255,0.1)' : '1px solid #E5E7EB',
            borderRadius: '12px',
            fontSize: '13px',
            boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
            maxWidth: '340px',
          },
          success: { duration: 3000 },
          error:   { duration: 4000 },
        }}
      />
      <Routes>
        <Route path="/login"           element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/register"        element={<PublicRoute><Register /></PublicRoute>} />
        <Route path="/forgot-password" element={<PublicRoute><ForgotPassword /></PublicRoute>} />
        <Route path="/"                element={<PrivateRoute><Home /></PrivateRoute>} />
        <Route path="/profile"         element={<PrivateRoute><Profile /></PrivateRoute>} />
        <Route path="/groups/:id"      element={<PrivateRoute><GroupDashboard /></PrivateRoute>} />
        <Route path="/groups/:id/expenses/new" element={<PrivateRoute><AddExpense /></PrivateRoute>} />
        <Route path="/groups/:id/chat" element={<PrivateRoute><Chat /></PrivateRoute>} />
        <Route path="/chats"           element={<PrivateRoute><Chats /></PrivateRoute>} />
        <Route path="/friends"         element={<PrivateRoute><Friends /></PrivateRoute>} />
        <Route path="/dm/:partnerId"   element={<PrivateRoute><DMChat /></PrivateRoute>} />
        <Route path="/balances"        element={<PrivateRoute><Balances /></PrivateRoute>} />
        <Route path="/settle"          element={<PrivateRoute><Settle /></PrivateRoute>} />
        <Route path="/settle/success"  element={<PrivateRoute><SettleSuccess /></PrivateRoute>} />
        <Route path="/settle/failed"   element={<PrivateRoute><SettleFailed /></PrivateRoute>} />
        <Route path="/notifications"   element={<PrivateRoute><Notifications /></PrivateRoute>} />
        <Route path="/reports"         element={<PrivateRoute><Reports /></PrivateRoute>} />
        <Route path="/settings"        element={<PrivateRoute><Settings /></PrivateRoute>} />
        <Route path="*"                element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  )
}
