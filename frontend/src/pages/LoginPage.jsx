import { useState } from 'react'
import { useAuthStore } from '../store/authStore'
import { useNavigate, Link } from 'react-router-dom'
import { Layers, ArrowRight, ShieldCheck, FileSearch, MessageSquare, GitBranch } from 'lucide-react'
import toast from 'react-hot-toast'

const FEATURES = [
  {
    Icon: FileSearch,
    title: 'Document Extraction & Risk Scoring',
    desc: 'Parse PDF, DOCX, and TXT files into structured entities with automated compliance checks.',
  },
  {
    Icon: MessageSquare,
    title: 'Knowledge Base Search',
    desc: 'Query across indexed company documents with source-cited answers.',
  },
  {
    Icon: GitBranch,
    title: 'Approval Workflows',
    desc: 'Route documents for review with missing-field detection and role-based sign-off.',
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

      <div className="auth-shell">
        {/* Left: Product Overview */}
        <div className="hero-pane">
          <div className="hero-pill">
            <span className="status-dot" />
            Enterprise Document &amp; Workflow Suite
          </div>

          <h1 className="hero-title">
            Turn Business Documents into{' '}
            <span className="hero-accent-text">Structured Decisions</span>
          </h1>

          <p className="hero-subtitle">
            Centralize invoices, contracts, and internal policies with automated entity
            extraction, compliance scoring, and approval routing.
          </p>

          <div className="hero-features">
            {FEATURES.map(({ Icon, title, desc }, i) => (
              <div key={i} className="hero-feature-card">
                <div className="hero-feature-icon"><Icon size={17} /></div>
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
            <div className="logo-big"><Layers size={22} /></div>
            <h1>Sign in to EnterpriseAI</h1>
            <p>Access your organization workspace</p>
          </div>

          {/* Demo credentials */}
          <div style={{ marginBottom: 18, padding: '10px 12px', background: 'var(--bg-card)', borderRadius: 8, border: '1px solid var(--border)' }}>
            <div style={{ fontSize: 10.5, color: 'var(--text-muted)', marginBottom: 8, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Quick Demo Access</div>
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
              style={{ marginTop: 6, justifyContent: 'center', padding: '10px' }}>
              {loading ? <><span className="spinner" style={{ width: 16, height: 16 }} /> Signing in...</> : <>Sign In <ArrowRight size={15} /></>}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 18, fontSize: 13 }}>
            Don&apos;t have an account?{' '}
            <Link to="/register" style={{ color: 'var(--accent-light)', fontWeight: 500 }}>Create Account</Link>
          </p>

          <div className="flex items-center justify-center gap-1" style={{ marginTop: 14, fontSize: 11.5, color: 'var(--text-muted)' }}>
            <ShieldCheck size={13} /> Role-based access control
          </div>
        </div>
      </div>
    </div>
  )
}
