import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Sparkles, ArrowRight } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../services/api'

export default function RegisterPage() {
  const [form, setForm] = useState({
    username: '', email: '', full_name: '', password: '', department: ''
  })
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await api.post('/auth/register', form)
      toast.success('Account created! Please sign in.')
      navigate('/login')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  const update = (key) => (e) => setForm(p => ({ ...p, [key]: e.target.value }))

  return (
    <div className="login-page">
      <div className="auth-bg-grid" />
      <div className="auth-orb auth-orb-1" />
      <div className="auth-orb auth-orb-2" />
      <div className="login-card">
        <div className="login-logo">
          <div className="logo-big"><Sparkles size={24} /></div>
          <h1>Create Account</h1>
          <p>Join the EnterpriseAI Platform</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Username</label>
            <input className="form-input" placeholder="Choose a username" value={form.username}
              onChange={update('username')} required minLength={3} />
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-input" type="email" placeholder="you@company.com" value={form.email}
              onChange={update('email')} required />
          </div>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input className="form-input" placeholder="Your full name" value={form.full_name}
              onChange={update('full_name')} required minLength={2} />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-input" type="password" placeholder="Min 8 characters" value={form.password}
              onChange={update('password')} required minLength={8} />
          </div>
          <div className="form-group">
            <label className="form-label">Department <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(optional)</span></label>
            <input className="form-input" placeholder="e.g. Engineering, Finance" value={form.department}
              onChange={update('department')} />
          </div>
          <button className="btn btn-primary w-full" type="submit" disabled={loading}
            style={{ marginTop: 8, justifyContent: 'center', padding: '11px' }}>
            {loading ? <><span className="spinner" style={{ width: 16, height: 16 }} /> Creating account...</> : <>Create Account <ArrowRight size={15} /></>}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 20, fontSize: 13 }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--accent-light)', fontWeight: 600 }}>Sign In</Link>
        </p>
      </div>
    </div>
  )
}
