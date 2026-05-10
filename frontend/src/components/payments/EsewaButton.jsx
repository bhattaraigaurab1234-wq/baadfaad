import api from '../../services/api'
import toast from 'react-hot-toast'

const DEMO_MODE = import.meta.env.VITE_DEMO_MODE === 'true'
const ESEWA_URL = 'https://uat.esewa.com.np/epay/main'

export default function EsewaButton({ groupId, payeeId, amount, onSuccess }) {
  async function handleSimulate() {
    try {
      const initRes = await api.post('/api/payments/initiate', { groupId, payeeId, amount })
      const txnId = initRes.data.transaction.id
      await api.post('/api/payments/simulate', { transactionId: txnId })
      toast.success('Payment confirmed!')
      onSuccess?.()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Payment failed. Try again.')
    }
  }

  async function handleEsewa() {
    try {
      const res = await api.post('/api/payments/initiate', { groupId, payeeId, amount })
      const { esewaFormData } = res.data
      const form = document.createElement('form')
      form.method = 'POST'
      form.action = ESEWA_URL
      Object.entries(esewaFormData).forEach(([k, v]) => {
        if (k === 'esewaUrl') return
        const input = document.createElement('input')
        input.type = 'hidden'; input.name = k; input.value = v
        form.appendChild(input)
      })
      document.body.appendChild(form)
      form.submit()
    } catch {
      toast.error('Could not initiate eSewa payment.')
    }
  }

  return (
    <div className="space-y-3">
      {DEMO_MODE ? (
        <button onClick={handleSimulate}
          className="w-full py-4 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 font-bold text-base hover:bg-emerald-500/30 transition-all active:scale-95">
          ✓ Simulate Payment (Demo Mode)
        </button>
      ) : (
        <button onClick={handleEsewa}
          className="w-full py-4 rounded-2xl bg-[#60BB46] text-white font-bold text-base hover:bg-green-500 transition-all active:scale-95 shadow-lg">
          Pay with eSewa
        </button>
      )}
      {!DEMO_MODE && (
        <button onClick={handleSimulate}
          className="w-full py-3 rounded-2xl border border-white/10 text-white/50 text-sm hover:bg-white/5 transition-all">
          Simulate Payment (Fallback)
        </button>
      )}
    </div>
  )
}
