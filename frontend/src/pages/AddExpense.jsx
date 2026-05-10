import { useState, useEffect } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import { useGroupStore } from '../store/group.store'
import api from '../services/api'
import Button from '../components/ui/Button'
import toast from 'react-hot-toast'
import { ArrowLeft } from 'lucide-react'

const CATS = [
  {id:'food',label:'🍜 Food'},{id:'accommodation',label:'🏨 Hotel'},
  {id:'transport',label:'🚌 Transport'},{id:'activities',label:'🎯 Fun'},
  {id:'rent',label:'🏠 Rent'},{id:'other',label:'💰 Other'}
]

const inputCls = "w-full px-4 py-3 rounded-xl text-sm border focus:outline-none focus:border-primary transition-all " +
  "bg-white dark:bg-white/5 text-gray-900 dark:text-white border-gray-200 dark:border-white/10 placeholder-gray-400 dark:placeholder-white/30"

export default function AddExpense() {
  const { id: groupId } = useParams()
  const [sp] = useSearchParams()
  const editId = sp.get('edit')
  const navigate = useNavigate()
  const { currentGroup, addExpense } = useGroupStore()
  const [form, setForm] = useState({ title:'', amount:'', splitType:'equal', category:'food' })
  const [splits, setSplits] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!editId) return
    api.get('/api/expenses/' + editId).then(res => {
      const e = res.data.expense
      if (!e) return
      setForm({ title:e.title, amount:parseFloat(e.totalAmount), splitType:e.splitType, category:e.category||'other' })
      if (e.shares) setSplits(e.shares.map(s => ({ userId:s.userId, amount:parseFloat(s.shareAmount), percentage:parseFloat(s.percentage||0) })))
    }).catch(() => {})
  }, [editId])

  const members = currentGroup?.members || []
  const total = parseFloat(form.amount) || 0

  async function handleSubmit(e) {
    e.preventDefault()
    if (total <= 0) return toast.error('Amount must be greater than Rs. 0')
    setLoading(true)
    try {
      if (editId) {
        await api.patch('/api/expenses/' + editId, { ...form, amount: total, splits })
        toast.success('Expense updated!')
      } else {
        await addExpense(groupId, { ...form, amount: total, splits })
        toast.success('Expense added!')
      }
      navigate('/groups/' + groupId)
    } catch (err) {
      toast.error((err.response?.data?.error) || 'Could not save expense')
    } finally { setLoading(false) }
  }

  function updateSplit(uid, field, val) {
    setSplits(prev => {
      const filtered = prev.filter(s => s.userId !== uid)
      const existing = prev.find(s => s.userId === uid) || { userId: uid, amount: 0, percentage: 0 }
      return [...filtered, { ...existing, [field]: parseFloat(val) || 0 }]
    })
  }

  return (
    <div className="max-w-md mx-auto min-h-screen t-bg pb-8">
      <div className="sticky top-0 z-30 t-card border-b t-border px-4 pt-12 pb-4 flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-white/5 t-muted">
          <ArrowLeft size={18} />
        </button>
        <h1 className="text-xl font-bold t-ink">{editId ? 'Edit Expense' : 'Add Expense'}</h1>
      </div>

      <form onSubmit={handleSubmit} className="px-4 py-5 space-y-5">
        {/* Title */}
        <div className="space-y-1.5">
          <label className="block text-sm font-semibold t-ink">What for?</label>
          <input required value={form.title}
            onChange={e => setForm({...form, title:e.target.value})}
            className={inputCls} placeholder="Hotel Stay, Dinner, Fuel..." />
        </div>

        {/* Amount */}
        <div className="space-y-1.5">
          <label className="block text-sm font-semibold t-ink">Amount (NPR)</label>
          <div className="flex items-center border border-gray-200 dark:border-white/10 rounded-xl overflow-hidden focus-within:border-primary transition-all">
            <span className="px-4 py-3 text-sm font-semibold t-muted border-r border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/5">Rs.</span>
            <input required type="number" min="1" value={form.amount}
              onChange={e => setForm({...form, amount:e.target.value})}
              className="flex-1 px-4 py-3 text-sm bg-transparent t-ink focus:outline-none" placeholder="0" />
          </div>
        </div>

        {/* Category */}
        <div className="space-y-1.5">
          <label className="block text-sm font-semibold t-ink">Category</label>
          <div className="flex flex-wrap gap-2">
            {CATS.map(c => (
              <button key={c.id} type="button" onClick={() => setForm({...form, category:c.id})}
                className={'px-3 py-2 rounded-xl text-sm font-medium border transition-all ' +
                  (form.category === c.id
                    ? 'bg-primary text-white border-primary'
                    : 'border-gray-200 dark:border-white/10 t-muted hover:border-primary/50')}>
                {c.label}
              </button>
            ))}
          </div>
        </div>

        {/* Split type */}
        <div className="space-y-1.5">
          <label className="block text-sm font-semibold t-ink">Split type</label>
          <div className="flex gap-2">
            {['equal','exact','percentage'].map(t => (
              <button key={t} type="button" onClick={() => setForm({...form, splitType:t})}
                className={'flex-1 py-2.5 rounded-xl text-sm font-semibold capitalize border transition-all ' +
                  (form.splitType === t
                    ? 'bg-primary text-white border-primary'
                    : 'border-gray-200 dark:border-white/10 t-muted')}>
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Split preview */}
        {total > 0 && members.length > 0 && (
          <div className="t-card rounded-2xl p-4 border t-border space-y-3">
            <p className="text-sm font-semibold t-ink">Split preview</p>
            {form.splitType === 'equal' && members.map(m => (
              <div key={m.userId||m.id} className="flex justify-between items-center">
                <span className="text-sm t-muted">{m.user?.name}</span>
                <span className="text-sm font-semibold t-ink">Rs. {(total / members.length).toFixed(2)}</span>
              </div>
            ))}
            {form.splitType === 'exact' && (
              <>
                {members.map(m => {
                  const uid = m.userId || m.user?.id
                  const ex = splits.find(s => s.userId === uid)
                  return (
                    <div key={uid} className="flex items-center gap-3">
                      <span className="text-sm t-muted flex-1">{m.user?.name}</span>
                      <input type="number" placeholder="0" defaultValue={ex?.amount || ''}
                        className="w-28 border border-gray-200 dark:border-white/10 rounded-xl px-3 py-2 text-sm text-right t-ink bg-white dark:bg-white/5 focus:outline-none focus:border-primary"
                        onChange={e => updateSplit(uid, 'amount', e.target.value)} />
                    </div>
                  )
                })}
                <p className="text-xs t-muted">Total: Rs. {splits.reduce((s,v) => s+(v.amount||0), 0).toFixed(2)} / Rs. {total.toFixed(2)}</p>
              </>
            )}
            {form.splitType === 'percentage' && (
              <>
                {members.map(m => {
                  const uid = m.userId || m.user?.id
                  const ex = splits.find(s => s.userId === uid)
                  return (
                    <div key={uid} className="flex items-center gap-3">
                      <span className="text-sm t-muted flex-1">{m.user?.name}</span>
                      <div className="flex items-center gap-1">
                        <input type="number" placeholder="0" defaultValue={ex?.percentage || ''}
                          className="w-20 border border-gray-200 dark:border-white/10 rounded-xl px-3 py-2 text-sm text-right t-ink bg-white dark:bg-white/5 focus:outline-none focus:border-primary"
                          onChange={e => updateSplit(uid, 'percentage', e.target.value)} />
                        <span className="text-sm t-muted">%</span>
                      </div>
                    </div>
                  )
                })}
                <p className="text-xs t-muted">Total: {splits.reduce((s,v) => s+(v.percentage||0), 0).toFixed(1)}%</p>
              </>
            )}
          </div>
        )}

        <button type="submit" disabled={loading}
          className="w-full py-3.5 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-blue-600 active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center gap-2">
          {loading && <span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />}
          {editId ? 'Update Expense' : 'Save Expense'}
        </button>
      </form>
    </div>
  )
}
