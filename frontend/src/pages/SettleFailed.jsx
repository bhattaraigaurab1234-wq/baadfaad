import { useNavigate } from 'react-router-dom'
import Button from '../components/ui/Button'

export default function SettleFailed() {
  const navigate = useNavigate()
  return (
    <div className="max-w-md mx-auto min-h-screen bg-dark-1 flex items-center justify-center px-4">
      <div className="text-center">
        <div className="text-7xl mb-4">❌</div>
        <h1 className="text-2xl font-bold text-white">Payment Failed</h1>
        <p className="text-white/40 mt-2">Payment failed. Try again or use Simulate.</p>
        <Button variant="primary" size="lg" className="mt-8" onClick={() => navigate(-1)}>Try Again</Button>
      </div>
    </div>
  )
}
