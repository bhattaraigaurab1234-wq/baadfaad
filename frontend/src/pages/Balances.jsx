import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import { useAuthStore } from '../store/auth.store'
import Avatar from '../components/ui/Avatar'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import BottomNav from '../components/layout/BottomNav'
import { ChevronRight } from 'lucide-react'

export default function Balances() {
  const [balances, setBalances] = useState([])
  const [loading, setLoading] = useState(true)
  const user = useAuthStore(s => s.user)
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/api/balances/me')
      .then(res => { setBalances(res.data.balances || []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const iOwe    = balances.filter(b => b.owerId === user?.id)
  const owedMe  = balances.filter(b => b.oweeId === user?.id)

  function goSettle(b) {
    var name = b.owee && b.owee.name ? b.owee.name : 'them'
    navigate('/settle?groupId=' + b.groupId + '&payeeId=' + b.oweeId + '&amount=' + b.amount + '&payeeName=' + encodeURIComponent(name))
  }

  return (
    <div className="max-w-md mx-auto min-h-screen t-bg pb-24">
      <div className="sticky top-0 z-30 t-card border-b t-border px-5 pt-12 pb-4">
        <h1 className="text-xl font-bold t-ink">All Balances</h1>
        <p className="text-xs t-muted mt-0.5">Tap any balance to settle</p>
      </div>

      <div className="px-4 py-4 space-y-5">
        {loading && <p className="text-center t-muted py-8">Loading...</p>}
        {!loading && balances.length === 0 && (
          <div className="text-center py-16">
            <div className="text-5xl mb-3">&#10003;</div>
            <p className="font-semibold t-ink">All settled up!</p>
          </div>
        )}

        {iOwe.length > 0 && (
          <div>
            <h2 className="text-xs font-bold t-muted uppercase tracking-widest mb-3">You owe</h2>
            <div className="space-y-2">
              {iOwe.map(b => (
                <div key={b.id}
                  onClick={() => goSettle(b)}
                  className="t-card rounded-2xl px-4 py-3.5 flex items-center gap-3 cursor-pointer hover:shadow-card-hover active:scale-[0.99] transition-all border border-red-100 dark:border-red-500/20 bg-red-50/50 dark:bg-red-500/5">
                  <Avatar src={b.owee && b.owee.avatarUrl} name={b.owee && b.owee.name} gender={b.owee && b.owee.gender} />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold t-ink text-sm">{b.owee && b.owee.name}</p>
                    <p className="text-xs t-muted">{b.group && b.group.name} · tap to settle</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <p className="font-bold text-red-600 dark:text-red-400">Rs. {parseFloat(b.amount).toLocaleString()}</p>
                    <ChevronRight size={16} className="t-muted" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {owedMe.length > 0 && (
          <div>
            <h2 className="text-xs font-bold t-muted uppercase tracking-widest mb-3">Owed to you</h2>
            <div className="space-y-2">
              {owedMe.map(b => (
                <div key={b.id}
                  className="t-card rounded-2xl px-4 py-3.5 flex items-center gap-3 border border-green-100 dark:border-emerald-500/20 bg-green-50/50 dark:bg-emerald-500/5">
                  <Avatar src={b.ower && b.ower.avatarUrl} name={b.ower && b.ower.name} gender={b.ower && b.ower.gender} />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold t-ink text-sm">{b.ower && b.ower.name}</p>
                    <p className="text-xs t-muted">{b.group && b.group.name}</p>
                  </div>
                  <p className="font-bold text-green-600 dark:text-emerald-400 shrink-0">+Rs. {parseFloat(b.amount).toLocaleString()}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      <BottomNav />
    </div>
  )
}
