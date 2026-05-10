import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import { useGroupStore } from '../store/group.store'
import Avatar from '../components/ui/Avatar'
import BottomNav from '../components/layout/BottomNav'
import { Users, User } from 'lucide-react'

function timeAgo(d) {
  const m = Math.floor((Date.now() - new Date(d)) / 60000)
  if (m < 1) return 'now'
  if (m < 60) return `${m}m`
  const h = Math.floor(m/60)
  if (h < 24) return `${h}h`
  return `${Math.floor(h/24)}d`
}

export default function Chats() {
  const navigate = useNavigate()
  const { groups, fetchGroups } = useGroupStore()
  const [conversations, setConversations] = useState([])
  const [tab, setTab] = useState('dm')

  useEffect(() => {
    fetchGroups()
    fetchConversations()
    const iv = setInterval(fetchConversations, 5000)
    return () => clearInterval(iv)
  }, [])

  async function fetchConversations() {
    try { const r = await api.get('/api/dm'); setConversations(r.data.conversations) } catch {}
  }

  return (
    <div className="max-w-md mx-auto min-h-screen t-bg pb-24">
      <div className="sticky top-0 z-30 t-card border-b t-border px-5 pt-12 pb-0">
        <h1 className="text-xl font-bold t-ink mb-3">Messages</h1>
        <div className="flex">
          {[['dm','Direct'], ['groups','Groups']].map(([key, label]) => (
            <button key={key} onClick={() => setTab(key)}
              className={`flex-1 py-2.5 text-sm font-semibold transition-all border-b-2
                ${tab===key ? 'text-primary border-primary' : 't-muted border-transparent'}`}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 py-3 space-y-1">
        {tab === 'dm' && (
          <>
            {conversations.length === 0 && (
              <div className="text-center py-16">
                <User size={40} className="mx-auto t-muted opacity-30 mb-3" />
                <p className="font-semibold t-ink">No messages yet</p>
                <p className="text-sm t-muted mt-1">Go to Friends to start chatting</p>
                <button onClick={() => navigate('/friends')}
                  className="mt-4 px-5 py-2 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary-dark transition-all">
                  Find Friends
                </button>
              </div>
            )}
            {conversations.map(c => (
              <div key={c.partner.id} onClick={() => navigate(`/dm/${c.partner.id}`)}
                className="flex items-center gap-3 px-3 py-3 rounded-2xl hover:bg-surface dark:hover:bg-white/5 cursor-pointer transition-all active:scale-[0.99]">
                <div className="relative">
                  <Avatar src={c.partner.avatarUrl} name={c.partner.name} gender={c.partner.gender} />
                  {c.partner.isOnline && (
                    <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-card" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold t-ink text-sm">{c.partner.name}</p>
                    <p className="text-[10px] t-muted">{c.latestMessage ? timeAgo(c.latestMessage.createdAt) : ''}</p>
                  </div>
                  <p className="text-xs t-muted truncate mt-0.5">
                    {c.latestMessage?.type === 'gif' ? '🎬 GIF' : c.latestMessage?.content || 'Start chatting'}
                  </p>
                </div>
                {c.unreadCount > 0 && (
                  <span className="bg-primary text-white text-[10px] font-bold min-w-[18px] h-[18px] rounded-full flex items-center justify-center px-1">
                    {c.unreadCount}
                  </span>
                )}
              </div>
            ))}
          </>
        )}

        {tab === 'groups' && (
          <>
            {groups.length === 0 && (
              <div className="text-center py-16">
                <Users size={40} className="mx-auto t-muted opacity-30 mb-3" />
                <p className="font-semibold t-ink">No group chats</p>
                <p className="text-sm t-muted mt-1">Create a group first</p>
              </div>
            )}
            {groups.map(g => (
              <div key={g.id} onClick={() => navigate(`/groups/${g.id}/chat`)}
                className="flex items-center gap-3 px-3 py-3 rounded-2xl hover:bg-surface dark:hover:bg-white/5 cursor-pointer transition-all active:scale-[0.99]">
                <div className="w-10 h-10 rounded-xl bg-primary-light dark:bg-blue-500/10 flex items-center justify-center text-lg font-bold text-primary">
                  {g.name[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold t-ink text-sm">{g.name}</p>
                  <p className="text-xs t-muted">{g.members?.length} members</p>
                </div>
              </div>
            ))}
          </>
        )}
      </div>

      <BottomNav />
    </div>
  )
}
