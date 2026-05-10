import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/auth.store'
import Avatar from '../components/ui/Avatar'
import { ArrowLeft, Settings, Users, MessageCircle, Edit2 } from 'lucide-react'
import api from '../services/api'

export default function Profile() {
  const navigate = useNavigate()
  const { user, fetchMe } = useAuthStore()
  const [friendCount, setFriendCount] = useState(0)

  useEffect(() => {
    fetchMe()
    api.get('/api/friends').then(r => setFriendCount(r.data.friends?.length || 0)).catch(() => {})
  }, [])

  return (
    <div className="max-w-md mx-auto min-h-screen t-bg">
      <div className="sticky top-0 z-30 t-card border-b t-border px-4 pt-12 pb-3 flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="p-2 rounded-xl hover:bg-surface dark:hover:bg-white/5 t-muted">
          <ArrowLeft size={18} />
        </button>
        <h1 className="font-bold t-ink">My Profile</h1>
        <button onClick={() => navigate('/settings')} className="p-2 rounded-xl hover:bg-surface dark:hover:bg-white/5 t-muted">
          <Settings size={18} />
        </button>
      </div>

      <div className="px-5 py-8 space-y-5">
        {/* Avatar — shows uploaded photo */}
        <div className="flex flex-col items-center gap-3">
          {user?.avatarUrl && !user.avatarUrl.includes('dicebear') ? (
            <img src={user.avatarUrl} alt={user.name}
              className="w-24 h-24 rounded-full object-cover ring-4 ring-primary/20 shadow-lg" />
          ) : (
            <Avatar src={user?.avatarUrl} name={user?.name} gender={user?.gender} size="xl" />
          )}
          <div className="text-center">
            <h2 className="text-xl font-bold t-ink">{user?.name}</h2>
            {user?.bio && <p className="text-sm t-muted mt-1 italic">{user.bio}</p>}
          </div>
          <span className={'px-3 py-1 rounded-full text-xs font-semibold border ' +
            (user?.gender === 'female'
              ? 'bg-pink-50 text-pink-600 border-pink-200 dark:bg-pink-500/10 dark:text-pink-400'
              : 'bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400')}>
            {user?.gender === 'female' ? 'Female' : 'Male'}
          </span>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3">
          <button onClick={() => navigate('/friends')}
            className="t-card rounded-2xl p-4 flex flex-col items-center gap-1 hover:shadow-card-hover transition-all active:scale-95 border t-border">
            <span className="text-2xl font-bold text-primary">{friendCount}</span>
            <div className="flex items-center gap-1"><Users size={13} className="t-muted" /><p className="text-xs t-muted">Friends</p></div>
          </button>
          <button onClick={() => navigate('/chats')}
            className="t-card rounded-2xl p-4 flex flex-col items-center gap-1 hover:shadow-card-hover transition-all active:scale-95 border t-border">
            <span className="text-2xl font-bold text-primary">—</span>
            <div className="flex items-center gap-1"><MessageCircle size={13} className="t-muted" /><p className="text-xs t-muted">Messages</p></div>
          </button>
        </div>

        {/* Account info */}
        <div className="t-card rounded-2xl p-4 border t-border space-y-3">
          <p className="text-xs t-muted font-bold uppercase tracking-wide">Account Info</p>
          <div className="flex justify-between py-1.5 border-b t-border">
            <span className="text-sm t-muted">Email</span>
            <span className="text-sm font-medium t-ink">{user?.email}</span>
          </div>
          <div className="flex justify-between py-1.5 border-b t-border">
            <span className="text-sm t-muted">Phone</span>
            <span className="text-sm font-medium t-ink">{user?.phone || 'Not set'}</span>
          </div>
          <div className="flex justify-between py-1.5">
            <span className="text-sm t-muted">Member since</span>
            <span className="text-sm font-medium t-ink">
              {user?.createdAt ? new Date(user.createdAt).toLocaleDateString([], {month:'long', year:'numeric'}) : '—'}
            </span>
          </div>
        </div>

        <button onClick={() => navigate('/settings')}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border t-border t-muted text-sm font-semibold hover:bg-surface dark:hover:bg-white/5 transition-all">
          <Edit2 size={14} /> Edit Profile
        </button>
      </div>
    </div>
  )
}
