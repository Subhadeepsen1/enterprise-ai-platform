import { useState } from 'react'
import { useAuthStore } from '../store/authStore'
import { useNavigate, Link } from 'react-router-dom'
import { Sparkles, ArrowRight, ShieldCheck, FileSearch, MessageSquareCode, GitBranch } from 'lucide-react'
import toast from 'react-hot-toast'

const FEATURES = [
  {
    Icon: FileSearch,
    title: 'Intelligent Document Processing',
    desc: 'Automated PDF, DOCX & TXT extraction, entity parsing, and real-time risk scoring.',
  },
  {
    Icon: MessageSquareCode,
    title: 'Enterprise RAG Assistant',
    desc: 'Semantic ChromaDB retrieval with citation-backed answers powered by Groq.',
  },
  {
    Icon: GitBranch,
    title: 'AI Workflow Automation',
    desc: 'Smart approval routing, missing-field detection, and role-based governance.',
  },
]

export default function LoginPage() {
  const [form, setForm] = useState({ username: '', password: '' })
  const { login, loading } = useAuthStore()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    const ok = await login(form.username, form.password)
    if (ok) {
      toast.success('Welcome back!')
      navigate('/dashboard')
    } else {
      toast.error(useAuthStore.getState().error || 'Login failed')
    }
  }

  const fillDemo = (role) => {
    const creds = {
      admin: { username: 'admin', password: 'Admin123!' },
      manager: { username: 'manager', password: 'Manager123!' },
      employee: { username: 'employee', password: 'Employee123!' },
    }
    setForm(creds[role])
  }

  return (
    <div className="login-page">
      <div className="auth-bg-grid" />
      <div className="auth-orb auth-orb-1" />
      <div className="auth-orb auth-orb-2" />

      <div className="auth-shell">
        {/* Left: Animated Product Hero */}
        <div className="hero-pane">
          <div className="hero-pill">
            <span className="pulse-dot" />
            EnterpriseAI Platform · Production Ready
          </div>

          <h1 className="hero-title">
            Turn Business Documents into{' '}
            <span className="hero-gradient-text">Actionable Intelligence</span>
          </h1>

          <p className="hero-subtitle">
            Process invoices, contracts, and policies in seconds with automated risk analysis,
            vector-indexed knowledge search, and AI-assisted approval workflows.
          </p>

          <div className="hero-features">
            {FEATURES.map(({ Icon, title, desc }, i) => (
              <div key={i} className="hero-feature-card">
                <div className="hero-feature-icon"><Icon size={18} /></div>
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--text-primary)' }}>{title}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 2 }}>{desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Sign In Card */}
        <div className="login-card">
          <div className="login-logo">
            <div className="logo-big"><Sparkles size={24} /></div>
            <h1>Welcome Back</h1>
            <p>Sign in to your EnterpriseAI workspace</p>
          </div>

          {/* Demo credentials */}
          <div style={{ marginBottom: 20, padding: '12px 14px', background: 'rgba(99, 102, 241, 0.08)', borderRadius: 12, border: '1px solid rgba(99, 102, 241, 0.2)' }}>
            <div style={{ fontSize: 10.5, color: 'var(--text-secondary)', marginBottom: 8, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Quick Demo Access</div>
            <div style={{ display: 'flex', gap: 6 }}>
              {['admin', 'manager', 'employee'].map(role => (
                <button key={role} type="button" onClick={() => fillDemo(role)} className="btn btn-sm btn-secondary" id={`demo-${role}`}
                  style={{ flex: 1, fontSize: 11.5, textTransform: 'capitalize', justifyContent: 'center' }}>
                  {role}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Username</label>
              <input id="input-username" className="form-input" placeholder="Enter username" value={form.username}
                onChange={e => setForm(p => ({ ...p, username: e.target.value }))} required />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input id="input-password" type="password" className="form-input" placeholder="Enter password" value={form.password}
                onChange={e => setForm(p => ({ ...p, password: e.target.value }))} required />
            </div>
            <button id="btn-login" className="btn btn-primary w-full" type="submit" disabled={loading}
              style={{ marginTop: 8, justifyContent: 'center', padding: '11px' }}>
              {loading ? <><span className="spinner" style={{ width: 16, height: 16 }} /> Signing in...</> : <>Sign In <ArrowRight size={15} /></>}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 20, fontSize: 13 }}>
            Don&apos;t have an account?{' '}
            <Link to="/register" style={{ color: 'var(--accent-light)', fontWeight: 600 }}>Create Account</Link>
          </p>

          <div className="flex items-center justify-center gap-1" style={{ marginTop: 14, fontSize: 11.5, color: 'var(--text-muted)' }}>
            <ShieldCheck size={13} /> Secured with JWT · Role-based access control
          </div>
        </div>
      </div>
    </div>
  )
}
