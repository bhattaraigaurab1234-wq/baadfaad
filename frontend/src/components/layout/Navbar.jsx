import { useAuthStore } from '../../store/auth.store'
import { useNavigate } from 'react-router-dom'

export default function Navbar({ title, showBack }) {
  const logout = useAuthStore(s => s.logout)
  const navigate = useNavigate()
  return (
    <nav className="fixed top-0 left-0 right-0 z-40 bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between max-w-md mx-auto">
      <div className="flex items-center gap-3">
        {showBack && <button onClick={() => navigate(-1)} className="p-1 rounded-full hover:bg-gray-100">←</button>}
        <span className="font-bold text-gray-900 text-lg">{title || '🤝 Baadfaad'}</span>
      </div>
    </nav>
  )
}
