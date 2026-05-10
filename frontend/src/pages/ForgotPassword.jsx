import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../services/api'
import toast from 'react-hot-toast'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'

export default function ForgotPassword() {
  const [step, setStep] = useState(1) // 1=email, 2=token+new pass
  const [email, setEmail] = useState('')
  const [token, setToken] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [generatedToken, setGeneratedToken] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  async function handleForgot(e) {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await api.post('/api/auth/forgot-password', { email })
      setGeneratedToken(res.data.resetToken)
      toast.success('Reset token generated!')
      setStep(2)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Email not found')
    } finally { setLoading(false) }
  }

  async function handleReset(e) {
    e.preventDefault()
    setLoading(true)
    try {
      await api.post('/api/auth/reset-password', { email, resetToken: token, newPassword })
      toast.success('Password reset! Please login.')
      navigate('/login')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Reset failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-dark-1 flex items-center justify-center px-4 relative overflow-hidden">
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-sm fade-in relative z-10">
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🔐</div>
          <h1 className="text-2xl font-bold gradient-text">Reset Password</h1>
        </div>

        <div className="glass-card rounded-3xl p-6 shadow-glass">
          {step === 1 ? (
            <form onSubmit={handleForgot} className="space-y-4">
              <p className="text-white/60 text-sm">Enter your email to get a reset token.</p>
              <Input label="Email" type="email" required value={email}
                onChange={e => setEmail(e.target.value)} placeholder="siwani@baadfaad.demo" />
              <Button variant="primary" size="lg" type="submit" loading={loading}>Get Reset Token</Button>
            </form>
          ) : (
            <form onSubmit={handleReset} className="space-y-4">
              <div className="glass rounded-2xl p-4 border border-primary/30">
                <p className="text-xs text-white/50 mb-1">Your reset token (valid 15 min):</p>
                <p className="text-2xl font-bold tracking-widest gradient-text text-center">{generatedToken}</p>
              </div>
              <Input label="Enter token" required value={token}
                onChange={e => setToken(e.target.value)} placeholder="Paste token above" />
              <Input label="New password" type="password" required value={newPassword}
                onChange={e => setNewPassword(e.target.value)} placeholder="Min 8 characters" />
              <Button variant="primary" size="lg" type="submit" loading={loading}>Reset Password</Button>
            </form>
          )}
          <p className="text-center text-sm text-white/40 mt-4">
            <Link to="/login" className="text-primary hover:text-pink transition-colors">← Back to login</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
