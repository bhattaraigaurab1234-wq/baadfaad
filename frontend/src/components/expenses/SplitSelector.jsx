import { useState, useEffect } from 'react'

export default function SplitSelector({ members, totalAmount, splitType, onChange }) {
  const [splits, setSplits] = useState({})

  useEffect(() => {
    if (!members?.length || !totalAmount) return
    if (splitType === 'equal') {
      const share = (parseFloat(totalAmount) / members.length).toFixed(2)
      const s = {}
      members.forEach(m => { s[m.userId || m.id] = { amount: share, percentage: (100 / members.length).toFixed(1) } })
      setSplits(s)
      onChange(members.map(m => ({ userId: m.userId || m.id, amount: share, percentage: 100 / members.length })))
    }
  }, [splitType, totalAmount, members?.length])

  const update = (userId, field, value) => {
    const next = { ...splits, [userId]: { ...splits[userId], [field]: value } }
    setSplits(next)
    onChange(Object.entries(next).map(([uid, v]) => ({ userId: uid, amount: v.amount, percentage: v.percentage })))
  }

  if (splitType === 'equal') {
    return (
      <div className="space-y-2">
        {members?.map(m => (
          <div key={m.userId || m.id} className="flex justify-between items-center py-1">
            <span className="text-sm text-gray-700">{m.user?.name || m.name}</span>
            <span className="text-sm font-medium text-gray-900">Rs. {splits[m.userId || m.id]?.amount || '0'}</span>
          </div>
        ))}
      </div>
    )
  }

  if (splitType === 'exact') {
    const total = Object.values(splits).reduce((s, v) => s + (parseFloat(v.amount) || 0), 0)
    const target = parseFloat(totalAmount) || 0
    return (
      <div className="space-y-3">
        {members?.map(m => (
          <div key={m.userId || m.id} className="flex items-center gap-3">
            <span className="text-sm text-gray-700 flex-1">{m.user?.name || m.name}</span>
            <input type="number" placeholder="0" className="w-28 border border-gray-200 rounded-lg px-3 py-1.5 text-sm text-right"
              value={splits[m.userId || m.id]?.amount || ''} onChange={e => update(m.userId || m.id, 'amount', e.target.value)} />
          </div>
        ))}
        <p className={`text-xs font-medium ${Math.abs(total - target) < 0.01 ? 'text-green-600' : 'text-red-500'}`}>
          Total: Rs. {total.toFixed(2)} / Rs. {target.toFixed(2)}
        </p>
      </div>
    )
  }

  if (splitType === 'percentage') {
    const total = Object.values(splits).reduce((s, v) => s + (parseFloat(v.percentage) || 0), 0)
    return (
      <div className="space-y-3">
        {members?.map(m => (
          <div key={m.userId || m.id} className="flex items-center gap-3">
            <span className="text-sm text-gray-700 flex-1">{m.user?.name || m.name}</span>
            <div className="flex items-center gap-1">
              <input type="number" placeholder="0" className="w-20 border border-gray-200 rounded-lg px-3 py-1.5 text-sm text-right"
                value={splits[m.userId || m.id]?.percentage || ''} onChange={e => update(m.userId || m.id, 'percentage', e.target.value)} />
              <span className="text-sm text-gray-500">%</span>
            </div>
          </div>
        ))}
        <p className={`text-xs font-medium ${Math.abs(total - 100) < 0.01 ? 'text-green-600' : 'text-red-500'}`}>
          Total: {total.toFixed(1)}% {Math.abs(total - 100) > 0.01 ? `— need ${(100 - total).toFixed(1)}% more` : '✓'}
        </p>
      </div>
    )
  }
  return null
}
