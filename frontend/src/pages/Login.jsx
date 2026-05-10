import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuthStore } from '../store/auth.store'
import toast from 'react-hot-toast'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const login = useAuthStore(s => s.login)
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      await login(email, password)
      navigate('/')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Login failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen t-bg flex items-center justify-center px-4">
      <div className="w-full max-w-sm fade-in">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary mb-4 shadow-neon">
            <span className="text-3xl">🤝</span>
          </div>
          <h1 className="text-2xl font-bold gradient-text">Baadfaad</h1>
          <p className="text-sm t-muted mt-1">Split smarter. Settle faster.</p>
        </div>

        <div className="t-card rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold t-ink">Sign in</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="Email" type="email" required value={email}
              onChange={e => setEmail(e.target.value)} placeholder="siwani@baadfaad.demo" />
            <Input label="Password" type="password" required value={password}
              onChange={e => setPassword(e.target.value)} placeholder="••••••••" />
            <div className="flex justify-end">
              <Link to="/forgot-password" className="text-xs text-primary hover:underline">Forgot password?</Link>
            </div>
            <Button variant="primary" size="lg" type="submit" loading={loading}>Sign In</Button>
          </form>
          <p className="text-center text-sm t-muted">
            No account? <Link to="/register" className="text-primary font-semibold hover:underline">Register</Link>
          </p>
        </div>

        <div className="mt-4 t-card rounded-xl p-3 text-xs t-muted">
          <p className="font-semibold t-ink mb-1">Demo credentials</p>
          <p>siwani@baadfaad.demo / demo1234</p>
          <p>gaurab@baadfaad.demo / demo1234</p>
        </div>
      </div>
    </div>
  )
}
