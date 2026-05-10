import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../services/api'
import { useAuthStore } from '../store/auth.store'
import Avatar from '../components/ui/Avatar'
import { Send, ArrowLeft, Smile, Image as ImageIcon, Paperclip, Copy, Reply, Edit2, X, Bot } from 'lucide-react'
import toast from 'react-hot-toast'
import EmojiPicker from 'emoji-picker-react'

const QUICK_REPLIES = ['Hi there!', "What's up?", 'Sure!', 'Ok!', "Let's split it!", "I'll pay you back"]

const GREETING_GIFS = [
  'https://media.giphy.com/media/3oEjI6SIIHBdRxXI40/giphy.gif',
  'https://media.giphy.com/media/l0MYt5jPR6QX5pnqM/giphy.gif',
  'https://media.giphy.com/media/xT9IgG50Lg7russbDa/giphy.gif',
  'https://media.giphy.com/media/26FPy3QZQqGtDcrja/giphy.gif',
  'https://media.giphy.com/media/3oz8xIsloV7zOmt81G/giphy.gif',
  'https://media.giphy.com/media/l0HlvtIPzPdt2usKs/giphy.gif',
]

const GIPHY_KEY = 'dc6zaTOxFJmzC'

function CheckIcon({ status }) {
  const color = status === 'read' ? '#3B82F6' : '#9CA3AF'
  if (status === 'sent') {
    return (
      <svg width="12" height="9" viewBox="0 0 12 9" fill="none">
        <path d="M1 4.5L4 7.5L11 1" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    )
  }
  return (
    <svg width="16" height="9" viewBox="0 0 16 9" fill="none">
      <path d="M1 4.5L4 7.5L9 1" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M6 4.5L9 7.5L15 1" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

function timeStr(d) { return new Date(d).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }

function dateSep(d) {
  const date = new Date(d), today = new Date(), yesterday = new Date(today)
  yesterday.setDate(today.getDate() - 1)
  if (date.toDateString() === today.toDateString()) return 'Today'
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday'
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' })
}

export default function DMChat() {
  const { partnerId } = useParams()
  const navigate = useNavigate()
  const user = useAuthStore(s => s.user)
  const myId = user?.id

  const [messages, setMessages] = useState([])
  const [partner, setPartner] = useState(null)
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [showEmoji, setShowEmoji] = useState(false)
  const [showGifs, setShowGifs] = useState(false)
  const [showGreeting, setShowGreeting] = useState(true)
  const [gifSearch, setGifSearch] = useState('')
  const [gifs, setGifs] = useState([])
  const [gifLoading, setGifLoading] = useState(false)
  const [replyTo, setReplyTo] = useState(null)
  const [ctxMenu, setCtxMenu] = useState(null)
  const [showPartnerInfo, setShowPartnerInfo] = useState(false)
  const [aiQuery, setAiQuery] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  const [showAiSearch, setShowAiSearch] = useState(false)
  const bottomRef = useRef()
  const inputRef = useRef()
  const fileRef = useRef()

  useEffect(() => {
    fetchMessages()
    const iv = setInterval(fetchMessages, 3000)
    const t = setTimeout(() => setShowGreeting(false), 4000)
    return () => { clearInterval(iv); clearTimeout(t) }
  }, [partnerId])

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  async function fetchMessages() {
    try {
      const res = await api.get('/api/dm/' + partnerId)
      setMessages(res.data.messages || [])
      setPartner(res.data.partner)
    } catch {}
  }

  async function sendText(content, type, gifUrl) {
    const msgType = type || 'text'
    const msgGif = gifUrl || null
    if (!content && !msgGif) return
    setSending(true)
    try {
      const payload = { content: content || '', type: msgType, gifUrl: msgGif }
      if (replyTo) payload.replyToId = replyTo.id
      const res = await api.post('/api/dm/' + partnerId, payload)
      setMessages(prev => [...prev, res.data.message])
      setInput('')
      setShowEmoji(false)
      setShowGifs(false)
      setReplyTo(null)
    } catch { toast.error('Could not send') }
    finally { setSending(false) }
  }

  async function sendPhoto(file) {
    const reader = new FileReader()
    reader.onload = (e) => sendText('', 'gif', e.target.result)
    reader.readAsDataURL(file)
  }

  async function searchGifs(q) {
    setGifLoading(true)
    try {
      const url = q
        ? 'https://api.giphy.com/v1/gifs/search?api_key=' + GIPHY_KEY + '&q=' + encodeURIComponent(q) + '&limit=18&rating=g'
        : 'https://api.giphy.com/v1/gifs/trending?api_key=' + GIPHY_KEY + '&limit=18&rating=g'
      const res = await fetch(url)
      const data = await res.json()
      setGifs(data.data || [])
    } catch {}
    finally { setGifLoading(false) }
  }

  useEffect(() => { if (showGifs) searchGifs('') }, [showGifs])

  function handleEmojiClick(emojiData) {
    setInput(prev => prev + emojiData.emoji)
    inputRef.current?.focus()
  }

  function copyMsg(msg) {
    navigator.clipboard.writeText(msg.content || '')
    toast.success('Copied!')
    setCtxMenu(null)
  }

  async function askAI() {
    if (!aiQuery.trim()) return
    setAiLoading(true)
    const q = aiQuery
    setAiQuery('')
    setShowAiSearch(false)
    try {
      const res = await api.post('/api/ai/query', { message: q })
      await sendText('AI: ' + res.data.reply)
    } catch { toast.error('AI unavailable') }
    finally { setAiLoading(false) }
  }

  function getDateLabel(msg, i) {
    if (i === 0) return dateSep(msg.createdAt)
    if (dateSep(msg.createdAt) !== dateSep(messages[i - 1].createdAt)) return dateSep(msg.createdAt)
    return null
  }

  return (
    <div className="max-w-md mx-auto min-h-screen t-bg flex flex-col relative">

      {/* Greeting popup */}
      {showGreeting && messages.length === 0 && (
        <div className="absolute top-20 left-1/2 z-50 fade-in pointer-events-none" style={{transform:'translateX(-50%)'}}>
          <div className="t-card rounded-xl p-3 shadow-lg border t-border text-center">
            <img src={GREETING_GIFS[0]} className="w-20 h-20 rounded-lg mx-auto object-cover" alt="hi" />
            <p className="text-xs t-muted mt-1.5">Say hello to {partner?.name?.split(' ')[0]}!</p>
          </div>
        </div>
      )}

      {/* Partner info modal */}
      {showPartnerInfo && partner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowPartnerInfo(false)} />
          <div className="relative t-card rounded-2xl p-5 w-full max-w-xs text-center shadow-xl border t-border fade-in">
            <button onClick={() => setShowPartnerInfo(false)} className="absolute top-3 right-3 p-1 t-muted"><X size={14} /></button>
            {partner.avatarUrl && !partner.avatarUrl.includes('dicebear') ? (
              <img src={partner.avatarUrl} alt={partner.name} className="w-16 h-16 rounded-full object-cover mx-auto mb-3 ring-2 ring-primary/20" />
            ) : (
              <Avatar src={partner.avatarUrl} name={partner.name} gender={partner.gender} size="lg" className="mx-auto mb-3" />
            )}
            <h3 className="font-bold t-ink">{partner.name}</h3>
            {partner.bio && <p className="text-xs t-muted mt-1 italic">{partner.bio}</p>}
            <div className="mt-3 text-left border t-border rounded-xl overflow-hidden">
              <div className="flex justify-between px-3 py-2 border-b t-border">
                <span className="text-xs t-muted">Gender</span>
                <span className="text-xs font-medium t-ink capitalize">{partner.gender || 'Not set'}</span>
              </div>
              <div className="flex justify-between px-3 py-2">
                <span className="text-xs t-muted">Status</span>
                <span className={'text-xs font-semibold ' + (partner.isOnline ? 'text-green-500' : 't-muted')}>
                  {partner.isOnline ? 'Active now' : 'Offline'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Context menu */}
      {ctxMenu && (
        <div className="fixed z-50 t-card border t-border rounded-xl shadow-xl overflow-hidden"
          style={{top: ctxMenu.y, left: ctxMenu.x, minWidth: 150}}>
          <button onClick={() => { setReplyTo(ctxMenu.msg); setCtxMenu(null); inputRef.current?.focus() }}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs t-ink hover:bg-gray-50 dark:hover:bg-white/5">
            <Reply size={13} /> Reply
          </button>
          <button onClick={() => copyMsg(ctxMenu.msg)}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs t-ink hover:bg-gray-50 dark:hover:bg-white/5">
            <Copy size={13} /> Copy
          </button>
          {ctxMenu.msg.senderId === myId && (
            <button onClick={() => { setInput(ctxMenu.msg.content); setCtxMenu(null); inputRef.current?.focus() }}
              className="w-full flex items-center gap-2 px-3 py-2 text-xs t-ink hover:bg-gray-50 dark:hover:bg-white/5">
              <Edit2 size={13} /> Edit
            </button>
          )}
          <button onClick={() => setCtxMenu(null)}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-500 border-t t-border hover:bg-red-50 dark:hover:bg-red-500/10">
            <X size={13} /> Cancel
          </button>
        </div>
      )}

      {/* AI overlay */}
      {showAiSearch && (
        <div className="absolute top-16 left-3 right-3 z-50 t-card border t-border rounded-xl p-3 shadow-xl fade-in">
          <div className="flex items-center gap-2 mb-2">
            <Bot size={14} style={{color:'var(--primary)'}} />
            <p className="text-xs font-semibold t-ink">Ask AI</p>
            <button onClick={() => setShowAiSearch(false)} className="ml-auto t-muted"><X size={13} /></button>
          </div>
          <div className="flex gap-2">
            <input value={aiQuery} onChange={e => setAiQuery(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && askAI()}
              placeholder="e.g. split 3000 between 3 people"
              className="flex-1 border border-gray-200 dark:border-white/10 rounded-lg px-3 py-2 text-xs t-ink bg-white dark:bg-white/5 focus:outline-none focus:border-primary" />
            <button onClick={askAI} disabled={aiLoading || !aiQuery.trim()}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white disabled:opacity-50"
              style={{background:'var(--primary)'}}>
              {aiLoading ? '...' : 'Ask'}
            </button>
          </div>
          <div className="flex flex-wrap gap-1 mt-2">
            {['Split 5000 between 4', 'Is user@email.com registered?', 'How to settle?'].map(s => (
              <button key={s} onClick={() => setAiQuery(s)}
                className="px-2 py-1 rounded text-xs border border-gray-200 dark:border-white/10 t-muted hover:border-primary">
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Header */}
      <div className="sticky top-0 z-40 t-card border-b t-border px-3 pt-10 pb-2.5 flex items-center gap-2.5">
        <button onClick={() => navigate(-1)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 t-muted"><ArrowLeft size={17} /></button>
        <button onClick={() => setShowPartnerInfo(true)} className="focus:outline-none active:scale-90 transition-transform">
          {partner && <Avatar src={partner.avatarUrl} name={partner.name} gender={partner.gender} size="sm" />}
        </button>
        <div className="flex-1 min-w-0 cursor-pointer" onClick={() => setShowPartnerInfo(true)}>
          <p className="font-semibold t-ink text-sm leading-tight">{partner?.name || '...'}</p>
          <p className="text-xs text-green-500">{partner?.isOnline ? 'Active now' : 'Offline'}</p>
        </div>
        {/* AI button — top right only */}
        <button onClick={() => setShowAiSearch(v => !v)}
          className={'p-1.5 rounded-lg transition-all ' + (showAiSearch ? 'text-white' : 't-muted hover:bg-gray-100 dark:hover:bg-white/5')}
          style={showAiSearch ? {background:'var(--primary)'} : {}}>
          <Bot size={18} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-3 py-3"
        onClick={() => { setShowEmoji(false); setShowGifs(false); setCtxMenu(null) }}>

        {messages.length === 0 && !showGreeting && (
          <div className="text-center py-10">
            <button onClick={() => setShowPartnerInfo(true)}>
              <Avatar src={partner?.avatarUrl} name={partner?.name} gender={partner?.gender} size="xl" className="mx-auto mb-2" />
            </button>
            <p className="font-semibold t-ink text-sm">{partner?.name}</p>
            <p className="text-xs t-muted mt-1">Start a conversation!</p>
            <div className="flex flex-wrap gap-2 justify-center mt-3">
              {QUICK_REPLIES.slice(0,4).map(r => (
                <button key={r} onClick={() => sendText(r)}
                  className="px-3 py-1.5 rounded-full border border-gray-200 dark:border-white/10 text-xs t-ink hover:bg-primary hover:text-white hover:border-primary transition-all">
                  {r}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-0.5">
          {messages.map((msg, i) => {
            const isMe = msg.senderId === myId
            const prevMsg = i > 0 ? messages[i-1] : null
            const nextMsg = i < messages.length-1 ? messages[i+1] : null
            const showAvatar = !isMe && (!prevMsg || prevMsg.senderId !== msg.senderId)
            const isLastInGroup = !nextMsg || nextMsg.senderId !== msg.senderId
            const dateLabel = getDateLabel(msg, i)

            return (
              <div key={msg.id}>
                {dateLabel && (
                  <div className="flex items-center gap-2 my-3">
                    <div className="flex-1 h-px bg-gray-200 dark:bg-white/10" />
                    <span className="text-xs t-muted px-2">{dateLabel}</span>
                    <div className="flex-1 h-px bg-gray-200 dark:bg-white/10" />
                  </div>
                )}

                <div
                  className={'flex items-end gap-1.5 ' + (isMe ? 'flex-row-reverse' : 'flex-row') + ' ' + (prevMsg?.senderId === msg.senderId ? 'mt-0.5' : 'mt-2.5')}
                  onContextMenu={e => {
                    e.preventDefault()
                    setCtxMenu({ msg, x: Math.min(e.clientX, window.innerWidth-165), y: Math.min(e.clientY, window.innerHeight-165) })
                  }}>

                  {!isMe && (
                    <div className="w-6 shrink-0 self-end mb-1">
                      {showAvatar
                        ? <button onClick={() => setShowPartnerInfo(true)}><Avatar src={msg.sender?.avatarUrl} name={msg.sender?.name} gender={msg.sender?.gender} size="xs" /></button>
                        : <div className="w-6" />}
                    </div>
                  )}

                  <div className={'flex flex-col ' + (isMe ? 'items-end' : 'items-start') + ' max-w-[70%]'}>
                    {!isMe && showAvatar && (
                      <p className="text-xs t-muted mb-0.5 ml-1">{msg.sender?.name}</p>
                    )}

                    {msg.type === 'gif' && msg.gifUrl ? (
                      <img src={msg.gifUrl} alt="media"
                        className={'rounded-xl max-w-full max-h-40 object-cover ' + (isMe ? 'rounded-br-sm' : 'rounded-bl-sm')} />
                    ) : (
                      <div className={'px-3 py-2 text-sm leading-relaxed break-words rounded-2xl ' +
                        (isMe ? 'text-white rounded-br-sm' : 'bg-white dark:bg-white/8 border border-gray-200 dark:border-white/10 t-ink rounded-bl-sm')}
                        style={isMe ? {background:'var(--primary)'} : {}}>
                        {msg.content}
                      </div>
                    )}

                    {isLastInGroup && (
                      <div className={'flex items-center gap-1 mt-0.5 px-1 ' + (isMe ? 'flex-row-reverse' : '')}>
                        <span className="text-xs t-muted" style={{fontSize:'10px'}}>{timeStr(msg.createdAt)}</span>
                        {isMe && <CheckIcon status={msg.status} />}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
        <div ref={bottomRef} />
      </div>

      {/* Reply bar */}
      {replyTo && (
        <div className="px-3 py-1.5 t-card border-t t-border flex items-center gap-2">
          <Reply size={12} style={{color:'var(--primary)'}} className="shrink-0" />
          <p className="text-xs t-muted flex-1 truncate">Replying: {replyTo.content || 'media'}</p>
          <button onClick={() => setReplyTo(null)} className="t-muted"><X size={12} /></button>
        </div>
      )}

      {/* Quick replies */}
      <div className="px-3 pb-1.5 flex gap-1.5 overflow-x-auto">
        {QUICK_REPLIES.map(r => (
          <button key={r} onClick={() => sendText(r)}
            className="px-2.5 py-1 rounded-full border border-gray-200 dark:border-white/10 text-xs t-ink whitespace-nowrap hover:bg-primary hover:text-white hover:border-primary transition-all shrink-0">
            {r}
          </button>
        ))}
      </div>

      {/* Emoji Picker */}
      {showEmoji && (
        <div className="absolute bottom-16 left-2 right-2 z-50" onClick={e => e.stopPropagation()}>
          <EmojiPicker onEmojiClick={handleEmojiClick} width="100%" height={300}
            theme={document.documentElement.classList.contains('dark') ? 'dark' : 'light'} />
        </div>
      )}

      {/* GIF Picker */}
      {showGifs && (
        <div className="absolute bottom-16 left-0 right-0 z-50 t-card border-t t-border p-3 shadow-xl"
          onClick={e => e.stopPropagation()}>
          <input value={gifSearch}
            onChange={e => { setGifSearch(e.target.value); searchGifs(e.target.value) }}
            placeholder="Search GIFs..."
            className="w-full border border-gray-200 dark:border-white/10 rounded-lg px-3 py-2 text-xs t-ink bg-white dark:bg-white/5 focus:outline-none focus:border-primary mb-2" />
          <div className="grid grid-cols-3 gap-1.5 max-h-44 overflow-y-auto">
            {gifLoading && <p className="col-span-3 text-center text-xs t-muted py-3">Loading...</p>}
            {!gifLoading && gifs.length === 0 && GREETING_GIFS.map((url, i) => (
              <img key={i} src={url} alt="gif"
                className="w-full h-16 object-cover rounded-lg cursor-pointer hover:opacity-80 active:scale-95 transition-all"
                onClick={() => sendText('', 'gif', url)} />
            ))}
            {!gifLoading && gifs.map((g, i) => {
              const url = g.images?.fixed_height_small?.url
              if (!url) return null
              return (
                <img key={i} src={url} alt="gif"
                  className="w-full h-16 object-cover rounded-lg cursor-pointer hover:opacity-80 active:scale-95 transition-all"
                  onClick={() => sendText('', 'gif', url)} />
              )
            })}
          </div>
        </div>
      )}

      {/* File input */}
      <input ref={fileRef} type="file" accept="image/*" className="hidden"
        onChange={e => { if (e.target.files?.[0]) sendPhoto(e.target.files[0]) }} />

      {/* Input bar — NO AI button here */}
      <div className="sticky bottom-0 t-card border-t t-border px-3 py-2.5">
        <div className="flex gap-1.5 items-center">
          <button onClick={e => { e.stopPropagation(); setShowEmoji(v => !v); setShowGifs(false) }}
            className={'p-2 rounded-lg transition-colors shrink-0 ' + (showEmoji ? 'text-white' : 't-muted hover:bg-gray-100 dark:hover:bg-white/5')}
            style={showEmoji ? {background:'var(--primary)'} : {}}>
            <Smile size={18} />
          </button>
          <button onClick={e => { e.stopPropagation(); setShowGifs(v => !v); setShowEmoji(false) }}
            className={'p-2 rounded-lg transition-colors shrink-0 ' + (showGifs ? 'text-white' : 't-muted hover:bg-gray-100 dark:hover:bg-white/5')}
            style={showGifs ? {background:'var(--primary)'} : {}}>
            <ImageIcon size={18} />
          </button>
          <button onClick={() => fileRef.current?.click()}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 t-muted transition-colors shrink-0">
            <Paperclip size={18} />
          </button>
          <input ref={inputRef} value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), sendText(input))}
            placeholder="Aa"
            className="flex-1 border border-gray-200 dark:border-white/10 rounded-2xl px-3 py-2 text-sm t-ink bg-gray-50 dark:bg-white/5 focus:outline-none focus:border-primary transition-all" />
          <button onClick={() => sendText(input)} disabled={sending || !input.trim()}
            className="w-9 h-9 rounded-full flex items-center justify-center hover:opacity-90 transition-all active:scale-90 disabled:opacity-40 shrink-0"
            style={{background:'var(--primary)'}}>
            <Send size={15} className="text-white" />
          </button>
        </div>
      </div>
    </div>
  )
}
