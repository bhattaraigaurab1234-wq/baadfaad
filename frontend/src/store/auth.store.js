import { create } from 'zustand'
import api from '../services/api'

function checkToken() {
  try {
    const token = localStorage.getItem('token')
    if (!token) return false
    const parts = token.split('.')
    if (parts.length !== 3) {
      localStorage.removeItem('token')
      return false
    }
    const payload = JSON.parse(atob(parts[1]))
    if (payload.exp && payload.exp * 1000 < Date.now()) {
      localStorage.removeItem('token')
      return false
    }
    return true
  } catch {
    localStorage.removeItem('token')
    return false
  }
}

const valid = checkToken()

export const useAuthStore = create((set) => ({
  user: null,
  token: valid ? localStorage.getItem('token') : null,
  isAuthenticated: valid,

  login: async (email, password) => {
    const res = await api.post('/api/auth/login', { email, password })
    const { token, user } = res.data
    localStorage.setItem('token', token)
    set({ token, user, isAuthenticated: true })
    return user
  },

  register: async (name, email, phone, password, gender) => {
    await api.post('/api/auth/register', { name, email, phone, password, gender })
    return true
  },

  fetchMe: async () => {
    try {
      const res = await api.get('/api/auth/me')
      set({ user: res.data.user })
    } catch {
      localStorage.removeItem('token')
      set({ user: null, token: null, isAuthenticated: false })
    }
  },

  logout: () => {
    localStorage.removeItem('token')
    set({ user: null, token: null, isAuthenticated: false })
    window.location.href = '/login'
  }
}))
