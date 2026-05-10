import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../services/api'
import { useAuthStore } from '../store/auth.store'
import Avatar from '../components/ui/Avatar'
import { Send, ArrowLeft } from 'lucide-react'
import toast from 'react-hot-toast'

function timeStr(d) {
  return new Date(d).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' })
}

export default function Chat() {
  const { id: groupId } = useParams()
  const navigate = useNavigate()
  const user = useAuthStore(s => s.user)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [groupName, setGroupName] = useState('')
  const bottomRef = useRef()

  useEffect(() => {
    fetchMessages()
    api.get(`/api/groups/${groupId}`).then(r => setGroupName(r.data.group?.name||''))
    const iv = setInterval(fetchMessages, 3000)
    return () => clearInterval(iv)
  }, [groupId])

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior:'smooth' }) }, [messages])

  async function fetchMessages() {
    try {
      const res = await api.get(`/api/groups/${groupId}/messages`)
      setMessages(res.data.messages)
    } catch {}
  }

  async function sendMessage(e) {
    e.preventDefault()
    if (!input.trim()) return
    setSending(true)
    try {
      const res = await api.post(`/api/groups/${groupId}/messages`, { content: input.trim() })
      setMessages(prev => [...prev, res.data.message])
      setInput('')
    } catch { toast.error('Could not send') }
    finally { setSending(false) }
  }

  return (
    <div className="max-w-md mx-auto min-h-screen t-bg flex flex-col">
      {/* Header */}
      <div className="sticky top-0 z-30 t-card border-b t-border px-4 pt-12 pb-3 flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-2 rounded-xl hover:bg-surface dark:hover:bg-white/5 t-muted transition-colors">
          <ArrowLeft size={18} />
        </button>
        <div className="w-9 h-9 rounded-xl bg-primary-light dark:bg-blue-500/10 flex items-center justify-center font-bold text-primary text-base">
          {groupName?.[0]?.toUpperCase() || '#'}
        </div>
        <div>
          <p className="font-semibold t-ink text-sm">{groupName}</p>
          <p className="text-[10px] t-muted">Group chat</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {messages.length === 0 && (
          <div className="text-center py-16">
            <p className="text-4xl mb-2">💬</p>
            <p className="text-sm t-muted">No messages yet. Say hello!</p>
          </div>
        )}
        {messages.map((msg, i) => {
          const isMe = msg.userId === user?.id
          const showName = !isMe && (i===0 || messages[i-1].userId !== msg.userId)
          return (
            <div key={msg.id} className={`flex gap-2 items-end ${isMe ? 'flex-row-reverse' : ''}`}>
              {!isMe && (
                <div className="w-7 shrink-0">
                  {showName && <Avatar src={msg.user?.avatarUrl} name={msg.user?.name} gender={msg.user?.gender} size="sm" />}
                </div>
              )}
              <div className={`max-w-[72%] flex flex-col gap-0.5 ${isMe ? 'items-end' : 'items-start'}`}>
                {showName && !isMe && <p className="text-[10px] t-muted px-1">{msg.user?.name}</p>}
                <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed
                  ${isMe
                    ? 'bg-primary text-white rounded-br-sm'
                    : 't-card border t-border t-ink rounded-bl-sm'}`}>
                  {msg.content}
                </div>
                <p className="text-[10px] t-muted px-1">{timeStr(msg.createdAt)}</p>
              </div>
            </div>
          )
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="sticky bottom-0 t-card border-t t-border px-4 py-3">
        <form onSubmit={sendMessage} className="flex gap-2 items-center">
          <input value={input} onChange={e => setInput(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 t-card border t-border rounded-xl px-4 py-2.5 text-sm t-ink placeholder-muted focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all" />
          <button type="submit" disabled={sending || !input.trim()}
            className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center hover:bg-primary-dark transition-all active:scale-90 disabled:opacity-40">
            <Send size={15} className="text-white" />
          </button>
        </form>
      </div>
    </div>
  )
}
