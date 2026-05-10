import { useEffect } from 'react'
import { useAuthStore } from '../store/auth.store'
import { useNavigate } from 'react-router-dom'

export function useAuth() {
  const { user, isAuthenticated, fetchMe, login, logout, register } = useAuthStore()

  useEffect(() => {
    if (isAuthenticated && !user) {
      fetchMe()
    }
  }, [isAuthenticated])

  return { user, isAuthenticated, login, logout, register }
}
