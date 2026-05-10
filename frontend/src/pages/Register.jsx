import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../services/api'
import toast from 'react-hot-toast'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Avatar from '../components/ui/Avatar'

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', gender: 'male' })
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    if (form.password.length < 8) return toast.error('Password must be at least 8 characters')
    setLoading(true)
    try {
      await api.post('/api/auth/register', {
        name: form.name, email: form.email,
        phone: form.phone, password: form.password, gender: form.gender
      })
      toast.success('Account created! Please login.')
      navigate('/login')   // ← redirect to login, NOT home
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-dark-1 flex items-center justify-center px-4 relative overflow-hidden">
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-pink/20 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-sm fade-in relative z-10 py-8">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold gradient-text">Create Account</h1>
          <p className="text-white/50 text-sm mt-1">Join Baadfaad today</p>
        </div>

        <div className="glass-card rounded-3xl p-6 shadow-glass space-y-4">
          {/* Avatar Preview */}
          <div className="flex flex-col items-center gap-2 py-2">
            <Avatar name={form.name || 'You'} gender={form.gender} size="xl" />
            <p className="text-xs text-white/30">Your avatar preview</p>
          </div>

          {/* Gender */}
          <div>
            <label className="block text-sm font-medium text-white/70 mb-2">I am</label>
            <div className="flex gap-3">
              {['male', 'female'].map(g => (
                <button key={g} type="button" onClick={() => setForm({ ...form, gender: g })}
                  className={`flex-1 py-2.5 rounded-2xl text-sm font-semibold border transition-all
                    ${form.gender === g
                      ? g === 'female' ? 'bg-pink/20 border-pink text-pink shadow-neon-pink' : 'bg-primary/20 border-primary text-primary shadow-neon'
                      : 'border-white/10 text-white/50 hover:border-white/20'}`}>
                  {g === 'male' ? '👨 Male' : '👩 Female'}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="Full name" required value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Siwani Khatri" />
            <Input label="Email" type="email" required value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" />
            <Input label="Phone" type="tel" value={form.phone}
              onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="98XXXXXXXX" />
            <Input label="Password" type="password" required value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })} placeholder="Min 8 characters" />
            <Button variant="primary" size="lg" type="submit" loading={loading}>Create Account</Button>
          </form>

          <p className="text-center text-sm text-white/40">
            Have account?{' '}
            <Link to="/login" className="text-primary hover:text-pink font-semibold transition-colors">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
