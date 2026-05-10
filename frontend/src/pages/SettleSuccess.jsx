import { useSearchParams, useNavigate } from 'react-router-dom'
import Button from '../components/ui/Button'

export default function SettleSuccess() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  return (
    <div className="max-w-md mx-auto min-h-screen bg-dark-1 flex items-center justify-center px-4">
      <div className="fixed top-0 left-0 w-full h-full">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/20 rounded-full blur-3xl" />
      </div>
      <div className="text-center relative z-10">
        <div className="text-7xl mb-4">✅</div>
        <h1 className="text-2xl font-bold text-white">Payment Confirmed!</h1>
        {params.get('amt') && <p className="text-white/50 mt-2">Rs. {parseFloat(params.get('amt')).toLocaleString()} sent</p>}
        {params.get('ref') && <p className="text-xs text-white/20 mt-1">Ref: {params.get('ref')}</p>}
        <Button variant="primary" size="lg" className="mt-8" onClick={() => navigate('/')}>Back to Home</Button>
      </div>
    </div>
  )
}
