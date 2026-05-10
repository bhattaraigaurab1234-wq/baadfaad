import { create } from 'zustand'
import api from '../services/api'

export const useNotificationStore = create((set, get) => ({
  notifications: [],
  unreadCount: 0,

  fetchNotifications: async () => {
    try {
      const res = await api.get('/api/notifications')
      const notifs = res.data.notifications
      set({
        notifications: notifs,
        unreadCount: notifs.filter(n => !n.isRead).length
      })
    } catch {}
  },

  markRead: async (id) => {
    try {
      await api.patch(`/api/notifications/${id}/read`)
      set(state => ({
        notifications: state.notifications.map(n => n.id === id ? { ...n, isRead: true } : n),
        unreadCount: Math.max(0, state.unreadCount - 1)
      }))
    } catch {}
  },

  markAllRead: async () => {
    try {
      await api.patch('/api/notifications/read-all')
      set(state => ({
        notifications: state.notifications.map(n => ({ ...n, isRead: true })),
        unreadCount: 0
      }))
    } catch (err) {
      console.error('markAllRead failed:', err)
    }
  }
}))
