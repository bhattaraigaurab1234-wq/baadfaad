import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import BottomNav from '../components/layout/BottomNav'
import { ArrowLeft, Download, TrendingUp, DollarSign } from 'lucide-react'
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

const COLORS = ['#2563EB','#10B981','#F59E0B','#EF4444','#8B5CF6','#EC4899']

export default function Reports() {
  const navigate = useNavigate()
  const [period, setPeriod] = useState('monthly')
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchData() }, [])

  async function fetchData() {
    setLoading(true)
    try {
      const res = await api.get('/api/payments/history')
      setTransactions(res.data.transactions || [])
    } catch {}
    finally { setLoading(false) }
  }

  function buildBarData() {
    const map = {}
    const now = new Date()
    transactions.forEach(function(t) {
      const d = new Date(t.createdAt)
      let key
      if (period === 'weekly') {
        const diff = Math.floor((now - d) / 86400000)
        if (diff > 28) return
        const w = Math.floor(diff / 7)
        if (w === 0) key = 'This week'
        else if (w === 1) key = 'Last week'
        else key = w + 'w ago'
      } else {
        const diffM = (now.getFullYear() - d.getFullYear()) * 12 + (now.getMonth() - d.getMonth())
        if (diffM > 5) return
        key = d.toLocaleDateString([], { month: 'short' })
      }
      if (!map[key]) map[key] = { name: key, paid: 0 }
      if (t.status === 'success') map[key].paid += parseFloat(t.amount)
    })
    return Object.values(map).reverse()
  }

  function buildPieData() {
    const map = {}
    transactions.filter(function(t) { return t.status === 'success' }).forEach(function(t) {
      const key = (t.group && t.group.name) ? t.group.name : 'Other'
      map[key] = (map[key] || 0) + parseFloat(t.amount)
    })
    return Object.entries(map).map(function(e) { return { name: e[0], value: e[1] } })
  }

  function downloadCSV() {
    const header = 'Date,From,To,Amount,Status,Group'
    const rows = transactions.map(function(t) {
      const date = new Date(t.createdAt).toLocaleDateString()
      const payer = (t.payer && t.payer.name) ? t.payer.name : ''
      const payee = (t.payee && t.payee.name) ? t.payee.name : ''
      const amount = t.amount || 0
      const status = t.status || ''
      const group = (t.group && t.group.name) ? t.group.name : ''
      return [date, payer, payee, amount, status, group].join(',')
    })
    const lines = [header].concat(rows)
    const csv = lines.join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'baadfaad-report-' + new Date().toISOString().slice(0,10) + '.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  const barData = buildBarData()
  const pieData = buildPieData()
  const totalPaid = transactions.filter(function(t){ return t.status==='success' }).reduce(function(s,t){ return s+parseFloat(t.amount) }, 0)
  const totalPending = transactions.filter(function(t){ return t.status==='pending' }).reduce(function(s,t){ return s+parseFloat(t.amount) }, 0)

  return (
    <div className="max-w-md mx-auto min-h-screen t-bg pb-24">
      <div className="sticky top-0 z-30 t-card border-b t-border px-4 pt-10 pb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button onClick={() => navigate(-1)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 t-muted">
            <ArrowLeft size={17} />
          </button>
          <h1 className="text-base font-bold t-ink">Reports</h1>
        </div>
        <button onClick={downloadCSV}
          className="flex items-center gap-1 text-xs font-semibold text-white px-3 py-1.5 rounded-lg hover:opacity-90 transition-all"
          style={{background:'var(--primary)'}}>
          <Download size={12} /> Export CSV
        </button>
      </div>

      <div className="px-3 py-3 space-y-3">
        {/* Period toggle */}
        <div className="flex gap-2 t-card rounded-xl p-1 border t-border">
          {['weekly','monthly'].map(function(p) {
            return (
              <button key={p} onClick={function(){ setPeriod(p) }}
                className={'flex-1 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ' + (period===p ? 'text-white' : 't-muted')}
                style={period===p ? {background:'var(--primary)'} : {}}>
                {p}
              </button>
            )
          })}
        </div>

        {/* Summary */}
        <div className="grid grid-cols-2 gap-2">
          <div className="t-card rounded-xl p-3 border border-green-100 dark:border-emerald-500/20 bg-green-50 dark:bg-emerald-500/5">
            <TrendingUp size={15} className="text-green-600 dark:text-emerald-400 mb-1" />
            <p className="text-xs t-muted">Total Settled</p>
            <p className="font-bold text-green-700 dark:text-emerald-400 text-sm mt-0.5">Rs. {totalPaid.toLocaleString()}</p>
          </div>
          <div className="t-card rounded-xl p-3 border border-orange-100 dark:border-orange-500/20 bg-orange-50 dark:bg-orange-500/5">
            <DollarSign size={15} className="text-orange-600 dark:text-orange-400 mb-1" />
            <p className="text-xs t-muted">Pending</p>
            <p className="font-bold text-orange-700 dark:text-orange-400 text-sm mt-0.5">Rs. {totalPending.toLocaleString()}</p>
          </div>
        </div>

        {/* Bar chart */}
        <div className="t-card rounded-xl p-3 border t-border">
          <h3 className="font-semibold t-ink text-xs mb-3">Payments ({period})</h3>
          {loading ? (
            <div className="h-32 animate-pulse bg-gray-100 dark:bg-white/5 rounded-lg" />
          ) : barData.length === 0 ? (
            <div className="h-32 flex items-center justify-center">
              <p className="text-xs t-muted">No payment data yet</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={150}>
              <BarChart data={barData} margin={{top:3,right:3,bottom:3,left:3}}>
                <XAxis dataKey="name" tick={{fontSize:10}} axisLine={false} tickLine={false} />
                <YAxis tick={{fontSize:9}} axisLine={false} tickLine={false}
                  tickFormatter={function(v){ return (v/1000).toFixed(0)+'k' }} />
                <Tooltip formatter={function(v){ return ['Rs. '+parseFloat(v).toLocaleString(),'Paid'] }}
                  contentStyle={{borderRadius:8,fontSize:11}} />
                <Bar dataKey="paid" fill="#2563EB" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Pie chart */}
        {pieData.length > 0 && (
          <div className="t-card rounded-xl p-3 border t-border">
            <h3 className="font-semibold t-ink text-xs mb-3">By Group</h3>
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" outerRadius={60} dataKey="value">
                  {pieData.map(function(_,i){ return <Cell key={i} fill={COLORS[i%COLORS.length]} /> })}
                </Pie>
                <Tooltip formatter={function(v){ return ['Rs. '+parseFloat(v).toLocaleString(),''] }}
                  contentStyle={{borderRadius:8,fontSize:11}} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-wrap gap-2 mt-1">
              {pieData.map(function(d,i){
                return (
                  <div key={i} className="flex items-center gap-1">
                    <div className="w-2.5 h-2.5 rounded-full" style={{background:COLORS[i%COLORS.length]}} />
                    <span className="text-xs t-muted">{d.name}</span>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Transaction list */}
        <div className="t-card rounded-xl p-3 border t-border">
          <h3 className="font-semibold t-ink text-xs mb-2">Recent Transactions</h3>
          {transactions.length === 0
            ? <p className="text-xs t-muted text-center py-4">No transactions yet</p>
            : transactions.slice(0,10).map(function(t){
                return (
                  <div key={t.id} className="flex items-center justify-between py-2 border-b t-border last:border-0">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium t-ink truncate">
                        {(t.payer&&t.payer.name)||'?'} to {(t.payee&&t.payee.name)||'?'}
                      </p>
                      <p className="text-xs t-muted">{(t.group&&t.group.name)||''} · {new Date(t.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right ml-2 shrink-0">
                      <p className="font-bold text-xs t-ink">Rs. {parseFloat(t.amount).toLocaleString()}</p>
                      <span className={'text-xs font-medium px-1.5 py-0.5 rounded-full ' +
                        (t.status==='success' ? 'bg-green-100 text-green-700 dark:bg-emerald-500/10 dark:text-emerald-400'
                          : t.status==='pending' ? 'bg-orange-100 text-orange-700'
                          : 'bg-red-100 text-red-600')}>
                        {t.status}
                      </span>
                    </div>
                  </div>
                )
              })
          }
        </div>
      </div>
      <BottomNav />
    </div>
  )
}
