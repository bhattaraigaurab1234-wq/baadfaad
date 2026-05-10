import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useGroupStore } from '../store/group.store'
import { useAuthStore } from '../store/auth.store'
import Avatar from '../components/ui/Avatar'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import BottomNav from '../components/layout/BottomNav'
import { ArrowLeft, Plus, MessageCircle, Edit2 } from 'lucide-react'
import api from '../services/api'
import toast from 'react-hot-toast'

const CATEGORY_EMOJI = { food:'F', accommodation:'H', transport:'T', activities:'A', rent:'R', other:'$' }

export default function GroupDashboard() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { currentGroup, expenses, balances, fetchGroup, loading } = useGroupStore()
  const user = useAuthStore(s => s.user)
  const [tab, setTab] = useState('expenses')

  useEffect(() => { fetchGroup(id) }, [id])

  async function handleDelete(expId) {
    if (!window.confirm('Delete this expense?')) return
    try {
      await api.delete('/api/expenses/' + expId)
      toast.success('Expense deleted')
      fetchGroup(id)
    } catch { toast.error('Could not delete') }
  }

  if (loading && !currentGroup) {
    return <div className="flex items-center justify-center min-h-screen t-bg t-muted">Loading...</div>
  }

  return (
    <div className="max-w-md mx-auto min-h-screen t-bg pb-24">
      <div className="sticky top-0 z-30 t-card border-b t-border px-4 pt-12 pb-4">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/')} className="p-2 rounded-xl hover:bg-surface dark:hover:bg-white/5 t-muted">
            <ArrowLeft size={18} />
          </button>
          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center font-bold text-primary text-lg flex-shrink-0">
            {currentGroup && currentGroup.name ? currentGroup.name[0].toUpperCase() : '?'}
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="font-bold t-ink truncate">{currentGroup && currentGroup.name}</h1>
            <p className="text-xs t-muted">{currentGroup && currentGroup.members ? currentGroup.members.length : 0} members</p>
          </div>
          <button onClick={() => navigate('/groups/' + id + '/chat')}
            className="p-2 rounded-xl hover:bg-surface dark:hover:bg-white/5 t-muted transition-colors">
            <MessageCircle size={18} />
          </button>
        </div>

        {/* Members row */}
        <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
          {currentGroup && currentGroup.members && currentGroup.members.map(m => (
            <div key={m.id} className="flex flex-col items-center gap-1 shrink-0">
              <Avatar src={m.user && m.user.avatarUrl} name={m.user && m.user.name}
                gender={m.user && m.user.gender} size="sm" />
              <span className="text-xs t-muted">{m.user && m.user.name ? m.user.name.split(' ')[0] : ''}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex t-card border-b t-border">
        {['expenses','balances'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={'flex-1 py-3 text-sm font-semibold capitalize transition-all ' + (tab === t ? 'text-primary border-b-2 border-primary' : 't-muted')}>
            {t}
          </button>
        ))}
      </div>

      <div className="px-4 py-4">
        {tab === 'expenses' && (
          <>
            <button onClick={() => navigate('/groups/' + id + '/expenses/new')}
              className="w-full flex items-center justify-center gap-2 bg-primary text-white font-semibold py-3.5 rounded-xl shadow-sm hover:bg-primary-dark transition-all active:scale-95 mb-4 text-sm">
              <Plus size={16} /> Add Expense
            </button>
            <Card>
              {!expenses || expenses.length === 0
                ? <div className="text-center py-10 t-muted">No expenses yet</div>
                : expenses.map(e => {
                    var myShare = e.shares && e.shares.find(s => s.userId === user && user.id)
                    var iAm = e.paidById === (user && user.id)
                    return (
                      <div key={e.id} className="flex items-center gap-3 py-3.5 border-b t-border last:border-0">
                        <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center text-sm font-bold text-primary shrink-0">
                          {CATEGORY_EMOJI[e.category] || '$'}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium t-ink text-sm truncate">{e.title}</p>
                          <p className="text-xs t-muted">{e.paidBy && e.paidBy.name} · {e.splitType}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-semibold t-ink text-sm">Rs. {parseFloat(e.totalAmount).toLocaleString()}</p>
                          {iAm && <Badge variant="success">you paid</Badge>}
                          {myShare && !myShare.isSettled && !iAm && (
                            <p className="text-xs text-red-500">-Rs. {parseFloat(myShare.shareAmount).toLocaleString()}</p>
                          )}
                        </div>
                        {/* Edit button — only for payer */}
                        {iAm && (
                          <button onClick={() => navigate('/groups/' + id + '/expenses/new?edit=' + e.id)}
                            className="p-1.5 rounded-lg hover:bg-surface dark:hover:bg-white/10 t-muted transition-all shrink-0">
                            <Edit2 size={14} />
                          </button>
                        )}
                      </div>
                    )
                  })
              }
            </Card>
          </>
        )}

        {tab === 'balances' && (
          <div className="space-y-3">
            {!balances || balances.length === 0
              ? <div className="text-center py-16"><div className="text-4xl mb-2">&#10003;</div><p className="t-muted">All settled up!</p></div>
              : balances.map(b => (
                <Card key={b.id}>
                  <div className="flex items-center gap-3">
                    <Avatar src={b.ower && b.ower.avatarUrl} name={b.ower && b.ower.name} gender={b.ower && b.ower.gender} />
                    <div className="flex-1">
                      <p className="text-sm t-ink">
                        <span className="font-semibold">{b.ower && b.ower.name}</span> owes <span className="font-semibold">{b.owee && b.owee.name}</span>
                      </p>
                      <p className="text-lg font-bold text-red-500 mt-0.5">Rs. {parseFloat(b.amount).toLocaleString()}</p>
                    </div>
                    {b.owerId === (user && user.id) && (
                      <Button size="sm" onClick={() => {
                        var name = b.owee && b.owee.name ? b.owee.name : 'them'
                        navigate('/settle?groupId=' + id + '&payeeId=' + b.oweeId + '&amount=' + b.amount + '&payeeName=' + encodeURIComponent(name))
                      }}>Settle</Button>
                    )}
                  </div>
                </Card>
              ))
            }
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  )
}
