import { useEffect, useRef } from 'react'
import { useNotificationStore } from '../store/notification.store'
import toast from 'react-hot-toast'

const NOTIF_ICONS = {
  expense_added:   '💸',
  settled:         '✅',
  friend_request:  '👥',
  friend_accepted: '🎉',
  new_message:     '💬',
  added_to_group:  '👋',
  reminder:        '⏰',
}

export function useNotifications() {
  const { fetchNotifications, unreadCount, notifications } = useNotificationStore()
  const seenIds = useRef(new Set())
  const ready = useRef(false)

  useEffect(() => {
    fetchNotifications().then(() => {
      const current = useNotificationStore.getState().notifications
      current.forEach(n => seenIds.current.add(n.id))
      ready.current = true
    })
    const iv = setInterval(fetchNotifications, 8000)
    return () => clearInterval(iv)
  }, [])

  useEffect(() => {
    if (!ready.current) return
    notifications.forEach(n => {
      if (!n.isRead && !seenIds.current.has(n.id)) {
        seenIds.current.add(n.id)
        const icon = NOTIF_ICONS[n.type] || '🔔'
        toast(icon + ' ' + n.message, {
          duration: 6000,
          id: n.id,
          style: { maxWidth: '320px' }
        })
      }
    })
  }, [notifications])

  return { unreadCount }
}
