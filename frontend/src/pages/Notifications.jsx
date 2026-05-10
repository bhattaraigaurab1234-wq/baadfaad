import { useEffect, useState } from 'react'
import { useNotificationStore } from '../store/notification.store'
import BottomNav from '../components/layout/BottomNav'

const ICONS = {
  expense_added:   '💸',
  settled:         '✅',
  friend_request:  '👥',
  friend_accepted: '🎉',
  new_message:     '💬',
  added_to_group:  '👋',
  reminder:        '⏰',
}

function timeAgo(d) {
  const m = Math.floor((Date.now() - new Date(d)) / 60000)
  if (m < 1) return 'just now'
  if (m < 60) return m + 'm ago'
  const h = Math.floor(m / 60)
  if (h < 24) return h + 'h ago'
  return Math.floor(h / 24) + 'd ago'
}

export default function Notifications() {
  const { notifications, fetchNotifications, markRead, markAllRead, unreadCount } = useNotificationStore()
  const [marking, setMarking] = useState(false)

  useEffect(() => { fetchNotifications() }, [])

  async function handleMarkAll() {
    setMarking(true)
    try { await markAllRead(); await fetchNotifications() }
    finally { setMarking(false) }
  }

  return (
    <div className="max-w-md mx-auto min-h-screen t-bg pb-24">
      <div className="sticky top-0 z-30 t-card border-b t-border px-4 pt-10 pb-3 flex items-center justify-between">
        <div>
          <h1 className="text-base font-bold t-ink">Notifications</h1>
          {unreadCount > 0 && (
            <p className="text-xs font-medium mt-0.5" style={{color:'var(--primary)'}}>
              {unreadCount} unread
            </p>
          )}
        </div>
        {unreadCount > 0 && (
          <button
            onClick={handleMarkAll}
            disabled={marking}
            className="text-xs font-semibold px-3 py-1.5 rounded-lg border disabled:opacity-50 transition-all"
            style={{color:'var(--primary)', borderColor:'var(--primary)', background:'var(--primary-light)'}}>
            {marking ? 'Marking...' : 'Mark all read'}
          </button>
        )}
      </div>

      <div className="px-3 py-3 space-y-2">
        {notifications.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-4xl mb-2">🔔</div>
            <p className="t-muted text-sm">No notifications yet</p>
          </div>
        ) : (
          notifications.map(n => (
            <div
              key={n.id}
              onClick={() => { if (!n.isRead) { markRead(n.id); fetchNotifications() } }}
              className={'flex gap-2.5 rounded-xl p-3 border cursor-pointer transition-all ' +
                (n.isRead
                  ? 'border-gray-200 dark:border-white/8'
                  : 'border-blue-200 dark:border-blue-500/30')}
              style={{
                background: n.isRead
                  ? 'var(--card)'
                  : 'var(--primary-light)'
              }}>
              <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 text-base"
                style={{background:'var(--bg)', border:'1px solid var(--border)'}}>
                {ICONS[n.type] || '🔔'}
              </div>
              <div className="flex-1 min-w-0">
                <p className={'text-xs leading-relaxed ' + (n.isRead ? 't-muted' : 't-ink font-medium')}>
                  {n.message}
                </p>
                <p className="text-xs t-muted mt-0.5" style={{fontSize:'10px'}}>{timeAgo(n.createdAt)}</p>
              </div>
              {!n.isRead && (
                <div className="w-2 h-2 rounded-full shrink-0 mt-1.5 animate-pulse"
                  style={{background:'var(--primary)'}} />
              )}
            </div>
          ))
        )}
      </div>
      <BottomNav />
    </div>
  )
}
