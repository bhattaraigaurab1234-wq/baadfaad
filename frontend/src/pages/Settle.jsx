import { useSearchParams, useNavigate } from 'react-router-dom'
import EsewaButton from '../components/payments/EsewaButton'
import BottomNav from '../components/layout/BottomNav'
import { ArrowLeft } from 'lucide-react'

export default function Settle() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  return (
    <div className="max-w-md mx-auto min-h-screen bg-dark-1 pb-24">
      <div className="fixed top-0 left-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
      <div className="sticky top-0 z-30 glass border-b border-white/5 px-4 pt-12 pb-4 flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-2 rounded-full hover:bg-white/10 text-white/60 hover:text-white"><ArrowLeft size={18} /></button>
        <h1 className="text-xl font-bold text-white">Settle Up</h1>
      </div>
      <div className="px-4 py-6 space-y-5 relative z-10">
        <div className="glass-card rounded-3xl p-8 text-center shadow-neon border border-primary/20">
          <p className="text-white/40 text-sm">Paying to</p>
          <p className="text-white font-bold text-lg mt-1">{params.get('payeeName')}</p>
          <p className="text-5xl font-bold gradient-text mt-4">Rs. {parseFloat(params.get('amount')||0).toLocaleString()}</p>
        </div>
        <EsewaButton groupId={params.get('groupId')} payeeId={params.get('payeeId')}
          amount={parseFloat(params.get('amount'))} onSuccess={() => navigate('/')} />
      </div>
      <BottomNav />
    </div>
  )
}
