import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/auth.store'
import { useTheme } from '../context/ThemeContext'
import Avatar from '../components/ui/Avatar'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import api from '../services/api'
import toast from 'react-hot-toast'
import BottomNav from '../components/layout/BottomNav'
import { Camera, LogOut, Moon, Sun, BarChart2, ChevronDown, ChevronUp, Shield } from 'lucide-react'

export default function Settings() {
  const { user, logout, fetchMe } = useAuthStore()
  const { dark, toggle } = useTheme()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    gender: user?.gender || 'male',
    bio: user?.bio || '',
    phonePrivacy: user?.phonePrivacy || 'friends'
  })
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [showEdit, setShowEdit] = useState(false)
  const fileRef = useRef()

  async function handleSave(e) {
    e.preventDefault()
    setLoading(true)
    try {
      await api.patch('/api/users/me', form)
      await fetchMe()
      toast.success('Profile updated!')
      setShowEdit(false)
    } catch { toast.error('Update failed') }
    finally { setLoading(false) }
  }

  async function handleAvatarUpload(e) {
    const file = e.target.files[0]
    if (!file) return
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append('avatar', file)
      const res = await api.post('/api/users/me/avatar', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      await fetchMe()
      toast.success('Avatar updated!')
    } catch { toast.error('Upload failed') }
    finally { setUploading(false) }
  }

  const inputClass = "w-full border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary transition-all " +
    "bg-white dark:bg-white/5 text-gray-900 dark:text-white border-gray-200 dark:border-white/10 placeholder-gray-400 dark:placeholder-white/30"

  return (
    <div className="max-w-md mx-auto min-h-screen t-bg pb-24">
      <div className="sticky top-0 z-30 t-card border-b t-border px-5 pt-12 pb-4">
        <h1 className="text-xl font-bold t-ink">Settings</h1>
      </div>

      <div className="px-4 py-5 space-y-4">
        {/* Profile card */}
        <div className="t-card rounded-2xl p-5 border t-border">
          <div className="flex items-center gap-4">
            <div className="relative shrink-0">
              <Avatar src={user?.avatarUrl} name={user?.name} gender={user?.gender} size="lg" />
              <button onClick={() => fileRef.current?.click()}
                className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-primary flex items-center justify-center shadow-md">
                {uploading
                  ? <span className="animate-spin w-3 h-3 border-2 border-white border-t-transparent rounded-full" />
                  : <Camera size={12} className="text-white" />}
              </button>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold t-ink text-base">{user?.name}</p>
              <p className="text-sm t-muted truncate">{user?.email}</p>
              {user?.bio && <p className="text-xs t-muted mt-1 italic">{user.bio}</p>}
            </div>
            <button onClick={() => setShowEdit(v => !v)} className="p-2 rounded-xl hover:bg-surface dark:hover:bg-white/10 t-muted transition-all">
              {showEdit ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </button>
          </div>

          {/* Collapsible edit form */}
          {showEdit && (
            <form onSubmit={handleSave} className="mt-5 space-y-3 border-t t-border pt-4">
              <div>
                <label className="block text-xs font-semibold t-muted uppercase tracking-wide mb-1.5">Name</label>
                <input value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                  className={inputClass} placeholder="Your name" />
              </div>
              <div>
                <label className="block text-xs font-semibold t-muted uppercase tracking-wide mb-1.5">Bio</label>
                <textarea value={form.bio} onChange={e => setForm({...form, bio: e.target.value})}
                  rows={2} placeholder="Write something about yourself..."
                  className={inputClass + ' resize-none'} />
              </div>
              <div>
                <label className="block text-xs font-semibold t-muted uppercase tracking-wide mb-1.5">Phone</label>
                <input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})}
                  className={inputClass} placeholder="98XXXXXXXX" />
              </div>
              <div>
                <label className="block text-xs font-semibold t-muted uppercase tracking-wide mb-1.5">Gender</label>
                <div className="flex gap-2">
                  {['male','female'].map(g => (
                    <button key={g} type="button" onClick={() => setForm({...form, gender: g})}
                      className={'flex-1 py-2.5 rounded-xl text-sm font-semibold capitalize border transition-all ' +
                        (form.gender === g ? 'bg-primary text-white border-primary' : 'border-gray-200 dark:border-white/10 text-gray-500 dark:text-white/50')}>
                      {g === 'male' ? 'Male' : 'Female'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Phone privacy */}
              <div>
                <label className="block text-xs font-semibold t-muted uppercase tracking-wide mb-1.5">
                  <Shield size={11} className="inline mr-1" />Phone visibility
                </label>
                <div className="flex gap-2">
                  {['only_me','friends','public'].map(opt => (
                    <button key={opt} type="button" onClick={() => setForm({...form, phonePrivacy: opt})}
                      className={'flex-1 py-2 rounded-xl text-xs font-semibold border transition-all ' +
                        (form.phonePrivacy === opt ? 'bg-primary text-white border-primary' : 'border-gray-200 dark:border-white/10 text-gray-500 dark:text-white/50')}>
                      {opt === 'only_me' ? 'Only me' : opt === 'friends' ? 'Friends' : 'Public'}
                    </button>
                  ))}
                </div>
              </div>

              <Button variant="primary" size="lg" type="submit" loading={loading}>Save Changes</Button>
            </form>
          )}
        </div>

        {/* Dark / Light toggle */}
        <div className="t-card rounded-2xl px-4 py-3.5 flex items-center justify-between border t-border">
          <div className="flex items-center gap-3">
            {dark ? <Moon size={18} className="text-primary" /> : <Sun size={18} className="text-primary" />}
            <div>
              <p className="text-sm font-semibold t-ink">{dark ? 'Dark Mode' : 'Light Mode'}</p>
              <p className="text-xs t-muted">Tap to switch</p>
            </div>
          </div>
          <button onClick={toggle}
            className={'w-12 h-6 rounded-full transition-all duration-300 relative ' + (dark ? 'bg-primary' : 'bg-gray-300')}>
            <span className={'absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all duration-300 ' + (dark ? 'left-6' : 'left-0.5')} />
          </button>
        </div>

        {/* Reports */}
        <button onClick={() => navigate('/reports')}
          className="w-full t-card rounded-2xl px-4 py-3.5 flex items-center gap-3 border t-border hover:shadow-card-hover transition-all text-left">
          <BarChart2 size={18} className="text-primary shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-semibold t-ink">Transaction Reports</p>
            <p className="text-xs t-muted">Weekly & monthly charts + CSV export</p>
          </div>
          <span className="t-muted text-sm">&#8250;</span>
        </button>

        {/* Sign out */}
        <button onClick={logout}
          className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl border border-red-200 dark:border-red-500/30 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all font-semibold text-sm">
          <LogOut size={15} /> Sign Out
        </button>
      </div>

      <BottomNav />
    </div>
  )
}
