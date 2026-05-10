import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import Avatar from '../components/ui/Avatar'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import BottomNav from '../components/layout/BottomNav'
import toast from 'react-hot-toast'
import { UserPlus, MessageCircle, Search, Check, X } from 'lucide-react'

export default function Friends() {
  const navigate = useNavigate()
  const [friends, setFriends] = useState([])
  const [pending, setPending] = useState([])
  const [searchResults, setSearchResults] = useState([])
  const [query, setQuery] = useState('')
  const [tab, setTab] = useState('friends')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchFriends()
    fetchPending()
  }, [])

  async function fetchFriends() {
    try { const r = await api.get('/api/friends'); setFriends(r.data.friends) } catch {}
  }
  async function fetchPending() {
    try { const r = await api.get('/api/friends/pending'); setPending(r.data.pending) } catch {}
  }

  async function search(q) {
    setQuery(q)
    if (q.length < 2) return setSearchResults([])
    try {
      const r = await api.get(`/api/friends/search?q=${q}`)
      setSearchResults(r.data.users)
    } catch {}
  }

  async function sendRequest(userId) {
    try {
      await api.post('/api/friends/request', { addresseeId: userId })
      toast.success('Friend request sent!')
      search(query)
    } catch (err) { toast.error(err.response?.data?.error || 'Failed') }
  }

  async function respond(friendshipId, action) {
    try {
      await api.patch(`/api/friends/${friendshipId}/respond`, { action })
      toast.success(action === 'accept' ? 'Friend added! 🎉' : 'Request declined')
      fetchFriends(); fetchPending()
    } catch {}
  }

  return (
    <div className="max-w-md mx-auto min-h-screen t-bg pb-24">
      <div className="sticky top-0 z-30 t-card border-b t-border px-5 pt-12 pb-4">
        <h1 className="text-xl font-bold t-ink">Friends</h1>

        {/* Search */}
        <div className="relative mt-3">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 t-muted" />
          <input value={query} onChange={e => search(e.target.value)}
            placeholder="Search by name or email..."
            className="w-full border t-border rounded-xl pl-8 pr-4 py-2.5 text-sm t-ink bg-surface dark:bg-white/5 focus:outline-none focus:border-primary" />
        </div>
      </div>

      <div className="px-4 py-4 space-y-4">
        {/* Search results */}
        {query.length >= 2 && (
          <div className="space-y-2">
            <p className="text-xs t-muted font-semibold uppercase tracking-wide">Search results</p>
            {searchResults.length === 0
              ? <p className="text-sm t-muted">No users found</p>
              : searchResults.map(u => (
                <div key={u.id} className="t-card rounded-2xl p-3 flex items-center gap-3">
                  <Avatar src={u.avatarUrl} name={u.name} gender={u.gender} />
                  <div className="flex-1">
                    <p className="font-semibold t-ink text-sm">{u.name}</p>
                    <p className="text-xs t-muted">{u.email}</p>
                  </div>
                  {u.friendStatus === 'accepted'
                    ? <span className="text-xs text-green-600 font-medium">Friends ✓</span>
                    : u.friendStatus === 'pending' && u.iRequested
                      ? <span className="text-xs t-muted">Sent</span>
                      : u.friendStatus === 'pending'
                        ? <span className="text-xs text-orange-500">Pending</span>
                        : <button onClick={() => sendRequest(u.id)}
                            className="flex items-center gap-1 text-xs bg-primary text-white px-3 py-1.5 rounded-xl hover:bg-primary-dark transition-all">
                            <UserPlus size={12} /> Add
                          </button>
                  }
                </div>
              ))
            }
          </div>
        )}

        {/* Pending requests */}
        {pending.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs t-muted font-semibold uppercase tracking-wide">
              Friend Requests ({pending.length})
            </p>
            {pending.map(p => (
              <div key={p.id} className="t-card rounded-2xl p-3 flex items-center gap-3 border border-primary/20">
                <Avatar src={p.requester.avatarUrl} name={p.requester.name} gender={p.requester.gender} />
                <div className="flex-1">
                  <p className="font-semibold t-ink text-sm">{p.requester.name}</p>
                  <p className="text-xs t-muted">wants to be friends</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => respond(p.id, 'accept')}
                    className="w-8 h-8 rounded-xl bg-green-500 flex items-center justify-center hover:bg-green-600 transition-all">
                    <Check size={14} className="text-white" />
                  </button>
                  <button onClick={() => respond(p.id, 'reject')}
                    className="w-8 h-8 rounded-xl bg-surface dark:bg-white/10 border t-border flex items-center justify-center hover:bg-red-50 hover:border-red-300 transition-all">
                    <X size={14} className="t-muted" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Friends list */}
        <div className="space-y-2">
          <p className="text-xs t-muted font-semibold uppercase tracking-wide">
            My Friends ({friends.length})
          </p>
          {friends.length === 0 && query.length < 2 && (
            <div className="text-center py-10">
              <div className="text-4xl mb-2">👥</div>
              <p className="t-muted text-sm">No friends yet. Search to add!</p>
            </div>
          )}
          {friends.map(({ friend, friendshipId }) => (
            <div key={friendshipId} className="t-card rounded-2xl p-3 flex items-center gap-3">
              <div className="relative">
                <Avatar src={friend.avatarUrl} name={friend.name} gender={friend.gender} />
                {friend.isOnline && (
                  <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-card" />
                )}
              </div>
              <div className="flex-1">
                <p className="font-semibold t-ink text-sm">{friend.name}</p>
                <p className="text-[10px] text-green-500">{friend.isOnline ? 'Active now' : 'Offline'}</p>
              </div>
              <button onClick={() => navigate(`/dm/${friend.id}`)}
                className="flex items-center gap-1.5 text-xs bg-primary/10 text-primary border border-primary/20 px-3 py-1.5 rounded-xl hover:bg-primary hover:text-white transition-all">
                <MessageCircle size={12} /> Chat
              </button>
            </div>
          ))}
        </div>
      </div>

      <BottomNav />
    </div>
  )
}
