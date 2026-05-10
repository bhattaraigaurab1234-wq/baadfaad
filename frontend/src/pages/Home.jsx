import { useEffect, useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useGroupStore } from '../store/group.store'
import { useAuthStore } from '../store/auth.store'
import { useNotifications } from '../hooks/useNotifications'
import Modal from '../components/ui/Modal'
import Input from '../components/ui/Input'
import Avatar from '../components/ui/Avatar'
import BottomNav from '../components/layout/BottomNav'
import toast from 'react-hot-toast'
import { Plus, TrendingUp, TrendingDown, ChevronRight, Bot, Send, X } from 'lucide-react'
import api from '../services/api'

const HERO_IMAGES = [
  'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=600&q=75',
  'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&q=75',
  'https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=600&q=75',
]

const GROUP_ICONS = ['🏔','🍜','🏠','🎯','✈','🎉','🎸','🏖','🎮','🍕']

const AI_SUGGESTIONS = [
  'How do I split a bill?',
  'How to add friends?',
  'How to settle debt?',
  'What is eSewa payment?',
]

export default function Home() {
  const { groups, fetchGroups, createGroup, loading } = useGroupStore()
  const user = useAuthStore(s => s.user)
  useNotifications()
  const navigate = useNavigate()
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ name:'', description:'', memberEmails:'' })
  const [creating, setCreating] = useState(false)
  const [heroImg, setHeroImg] = useState(0)

  // AI chat state
  const [showAI, setShowAI] = useState(false)
  const [aiMessages, setAiMessages] = useState([
    { role: 'ai', text: 'Hi! I am your Baadfaad assistant. Ask me anything about splitting bills, adding friends, or using the app!' }
  ])
  const [aiInput, setAiInput] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  const aiBottomRef = useRef()

  useEffect(() => {
    fetchGroups()
    const t = setInterval(() => setHeroImg(i => (i+1) % HERO_IMAGES.length), 4000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    if (aiBottomRef.current) aiBottomRef.current.scrollIntoView({ behavior: 'smooth' })
  }, [aiMessages])

  const totalOwed = groups.reduce((s,g) => { const n=parseFloat(g.netBalance||0); return n>0?s+n:s }, 0)
  const totalOwe  = groups.reduce((s,g) => { const n=parseFloat(g.netBalance||0); return n<0?s+Math.abs(n):s }, 0)

  async function handleCreate(e) {
    e.preventDefault()
    setCreating(true)
    try {
      const emails = form.memberEmails.split(',').map(e=>e.trim()).filter(Boolean)
      await createGroup({ name:form.name, description:form.description, memberEmails:emails })
      toast.success('"' + form.name + '" created!')
      setShowModal(false)
      setForm({ name:'', description:'', memberEmails:'' })
    } catch (err) {
      toast.error((err.response && err.response.data && err.response.data.error) || 'Could not create group')
    } finally { setCreating(false) }
  }

  async function sendAI(text) {
    const msg = text || aiInput
    if (!msg.trim()) return
    setAiMessages(prev => [...prev, { role: 'user', text: msg }])
    setAiInput('')
    setAiLoading(true)
    try {
      const res = await api.post('/api/ai/query', { message: msg })
      setAiMessages(prev => [...prev, { role: 'ai', text: res.data.reply }])
    } catch {
      setAiMessages(prev => [...prev, { role: 'ai', text: 'Sorry, AI is unavailable right now.' }])
    } finally { setAiLoading(false) }
  }

  return (
    <div className="max-w-md mx-auto min-h-screen t-bg pb-20">

      {/* Header */}
      <div className="sticky top-0 z-30 t-card border-b t-border px-3 pt-10 pb-3">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-xs t-muted">Welcome back</p>
            <h1 className="text-base font-bold t-ink">{user?.name?.split(' ')[0]}</h1>
          </div>
          <button onClick={() => navigate('/profile')} className="focus:outline-none active:scale-90 transition-transform">
            <Avatar src={user?.avatarUrl} name={user?.name} gender={user?.gender} size="md" />
          </button>
        </div>

        {/* Balance summary */}
        <div className="flex gap-2">
          <div className="flex-1 rounded-xl p-2.5 bg-green-50 dark:bg-emerald-500/10 border border-green-100 dark:border-emerald-500/20">
            <div className="flex items-center gap-1 mb-0.5">
              <TrendingUp size={10} className="text-green-600 dark:text-emerald-400" />
              <p className="text-xs t-muted uppercase tracking-wide" style={{fontSize:'9px'}}>Owed to you</p>
            </div>
            <p className="font-bold text-green-700 dark:text-emerald-400 text-sm">Rs. {totalOwed.toLocaleString()}</p>
          </div>
          <div className="flex-1 rounded-xl p-2.5 bg-red-50 dark:bg-red-500/10 border border-red-100 dark:border-red-500/20">
            <div className="flex items-center gap-1 mb-0.5">
              <TrendingDown size={10} className="text-red-500" />
              <p className="text-xs t-muted uppercase tracking-wide" style={{fontSize:'9px'}}>You owe</p>
            </div>
            <p className="font-bold text-red-600 dark:text-red-400 text-sm">Rs. {totalOwe.toLocaleString()}</p>
          </div>
        </div>
      </div>

      <div className="px-3 py-3 space-y-3">
        {/* Hero banner */}
        <div className="relative rounded-xl overflow-hidden h-28 shadow-sm">
          <img key={heroImg} src={HERO_IMAGES[heroImg]} alt="Friends" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-primary/80 via-primary/50 to-transparent" />
          <div className="absolute inset-0 flex items-center px-4">
            <div>
              <p className="text-white text-xs font-medium mb-0.5">Smart bill splitting</p>
              <p className="text-white font-bold text-sm leading-snug">Split bills.<br/>Stay friends.</p>
            </div>
          </div>
          <div className="absolute bottom-2 right-3 flex gap-1">
            {HERO_IMAGES.map((_,i) => (
              <div key={i} className={'h-1 rounded-full bg-white/80 transition-all ' + (i===heroImg?'w-4':'w-1 opacity-40')} />
            ))}
          </div>
        </div>

        {/* Groups header */}
        <div className="flex items-center justify-between">
          <h2 className="font-bold t-ink text-sm">Your Groups</h2>
          <button onClick={() => setShowModal(true)}
            className="flex items-center gap-1 text-xs font-semibold text-white px-2.5 py-1.5 rounded-lg hover:opacity-90 active:scale-95 transition-all"
            style={{background:'var(--primary)'}}>
            <Plus size={12} /> New Group
          </button>
        </div>

        {/* Skeletons */}
        {loading && [1,2,3].map(i => <div key={i} className="h-14 t-card rounded-xl animate-pulse" />)}

        {/* Empty */}
        {!loading && groups.length === 0 && (
          <div className="text-center py-10">
            <div className="text-3xl mb-2">👥</div>
            <p className="font-semibold t-ink text-sm">No groups yet</p>
            <p className="text-xs t-muted mt-1">Create one to start splitting!</p>
          </div>
        )}

        {/* Group list */}
        <div className="space-y-2">
          {groups.map(g => {
            const net = parseFloat(g.netBalance || 0)
            const icon = GROUP_ICONS[g.name.length % GROUP_ICONS.length]
            return (
              <div key={g.id} onClick={() => navigate('/groups/' + g.id)}
                className="t-card rounded-xl px-3 py-2.5 flex items-center gap-2.5 cursor-pointer hover:shadow-md active:scale-[0.99] transition-all fade-in">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center text-base shrink-0"
                  style={{background:'var(--primary-light)'}}>
                  {icon}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold t-ink text-sm truncate">{g.name}</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <div className="flex -space-x-1">
                      {g.members?.slice(0,3).map(m => (
                        <Avatar key={m.id} src={m.user?.avatarUrl} name={m.user?.name}
                          gender={m.user?.gender} size="xs" className="ring-1 ring-white dark:ring-gray-900" />
                      ))}
                    </div>
                    <p className="t-muted" style={{fontSize:'10px'}}>{g.members?.length} members</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {net === 0
                    ? <span className="text-xs t-muted">Settled</span>
                    : net > 0
                      ? <p className="font-bold text-green-600 dark:text-emerald-400 text-sm">+{net.toLocaleString()}</p>
                      : <p className="font-bold text-red-500 text-sm">-{Math.abs(net).toLocaleString()}</p>
                  }
                  <ChevronRight size={13} className="t-muted" />
                </div>
              </div>
            )
          })}
        </div>

        {/* ASK AI section */}
        <div className="t-card rounded-xl border t-border overflow-hidden">
          <button onClick={() => setShowAI(v => !v)}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 hover:bg-gray-50 dark:hover:bg-white/5 transition-all">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
              style={{background:'var(--primary-light)'}}>
              <Bot size={16} style={{color:'var(--primary)'}} />
            </div>
            <div className="flex-1 text-left">
              <p className="text-sm font-semibold t-ink">Ask AI</p>
              <p className="text-xs t-muted">Get help with splitting, friends & more</p>
            </div>
            <span className="text-sm t-muted">{showAI ? '▲' : '▼'}</span>
          </button>

          {showAI && (
            <div className="border-t t-border">
              {/* Chat messages */}
              <div className="px-3 py-2 space-y-2 max-h-52 overflow-y-auto">
                {aiMessages.map((m, i) => (
                  <div key={i} className={'flex ' + (m.role === 'user' ? 'justify-end' : 'justify-start')}>
                    {m.role === 'ai' && (
                      <div className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 mr-1.5 mt-0.5"
                        style={{background:'var(--primary-light)'}}>
                        <Bot size={12} style={{color:'var(--primary)'}} />
                      </div>
                    )}
                    <div className={'px-3 py-1.5 rounded-xl text-xs leading-relaxed max-w-[80%] ' +
                      (m.role === 'user'
                        ? 'text-white rounded-br-sm'
                        : 'bg-gray-100 dark:bg-white/10 text-gray-900 dark:text-white rounded-bl-sm')}
                      style={m.role === 'user' ? {background:'var(--primary)'} : {}}>
                      {m.text}
                    </div>
                  </div>
                ))}
                {aiLoading && (
                  <div className="flex justify-start">
                    <div className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 mr-1.5"
                      style={{background:'var(--primary-light)'}}>
                      <Bot size={12} style={{color:'var(--primary)'}} />
                    </div>
                    <div className="px-3 py-1.5 rounded-xl bg-gray-100 dark:bg-white/10">
                      <div className="flex gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{animationDelay:'0ms'}} />
                        <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{animationDelay:'150ms'}} />
                        <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{animationDelay:'300ms'}} />
                      </div>
                    </div>
                  </div>
                )}
                <div ref={aiBottomRef} />
              </div>

              {/* Suggestions */}
              <div className="px-3 pb-2 flex gap-1.5 overflow-x-auto">
                {AI_SUGGESTIONS.map(s => (
                  <button key={s} onClick={() => sendAI(s)}
                    className="px-2 py-1 rounded-full border border-gray-200 dark:border-white/10 text-xs t-muted whitespace-nowrap hover:border-primary hover:text-primary transition-all shrink-0">
                    {s}
                  </button>
                ))}
              </div>

              {/* Input */}
              <div className="px-3 pb-3 flex gap-2">
                <input value={aiInput} onChange={e => setAiInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && sendAI()}
                  placeholder="Ask anything..."
                  className="flex-1 border border-gray-200 dark:border-white/10 rounded-xl px-3 py-2 text-xs t-ink bg-gray-50 dark:bg-white/5 focus:outline-none focus:border-primary transition-all" />
                <button onClick={() => sendAI()} disabled={aiLoading || !aiInput.trim()}
                  className="w-8 h-8 rounded-xl flex items-center justify-center disabled:opacity-40 hover:opacity-90 transition-all active:scale-90"
                  style={{background:'var(--primary)'}}>
                  <Send size={13} className="text-white" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="New Group">
        <form onSubmit={handleCreate} className="space-y-3">
          <Input label="Group name" required value={form.name}
            onChange={e => setForm({...form, name:e.target.value})} placeholder="Pokhara Trip" />
          <Input label="Description" value={form.description}
            onChange={e => setForm({...form, description:e.target.value})} placeholder="Optional" />
          <div className="space-y-1">
            <label className="block text-xs font-semibold t-ink">
              Add members <span className="t-muted font-normal">(registered emails)</span>
            </label>
            <textarea value={form.memberEmails}
              onChange={e => setForm({...form, memberEmails:e.target.value})}
              placeholder="gaurab@baadfaad.demo, sneha@baadfaad.demo"
              rows={2}
              className="w-full border border-gray-200 dark:border-white/10 rounded-xl px-3 py-2 text-xs t-ink bg-white dark:bg-white/5 focus:outline-none focus:border-primary resize-none" />
          </div>
          <button type="submit" disabled={creating}
            className="w-full py-2.5 rounded-xl text-sm font-semibold text-white disabled:opacity-50 hover:opacity-90 transition-all"
            style={{background:'var(--primary)'}}>
            {creating ? 'Creating...' : 'Create Group'}
          </button>
        </form>
      </Modal>

      <BottomNav />
    </div>
  )
}
