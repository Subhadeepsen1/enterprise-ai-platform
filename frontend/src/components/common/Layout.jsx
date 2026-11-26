import { useState } from 'react'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import {
  LayoutDashboard, FileText, GitBranch, MessageSquare,
  BarChart3, Users, LogOut, Sparkles, Menu, X
} from 'lucide-react'

const navItems = [
  { section: 'Overview' },
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/analytics', label: 'Analytics', icon: BarChart3 },
  { section: 'Operations' },
  { path: '/documents', label: 'Documents', icon: FileText },
  { path: '/workflow', label: 'Workflows', icon: GitBranch },
  { section: 'Intelligence' },
  { path: '/chat', label: 'AI Assistant', icon: MessageSquare },
  { section: 'Administration', adminOnly: true },
  { path: '/users', label: 'User Management', icon: Users, adminOnly: true },
]

export default function Layout() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const currentPage = navItems.find(n => n.path && location.pathname.startsWith(n.path))?.label || 'Workspace'

  const handleNav = (path) => {
    navigate(path)
    setSidebarOpen(false)
  }

  return (
    <div className="app-layout">
      <div className={`sidebar-backdrop ${sidebarOpen ? 'open' : ''}`} onClick={() => setSidebarOpen(false)} />

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <div className="logo-icon"><Sparkles size={18} /></div>
          <div style={{ flex: 1 }}>
            <div className="logo-text">EnterpriseAI</div>
            <div className="logo-sub">Workflow Intelligence</div>
          </div>
          <button className="mobile-menu-btn" onClick={() => setSidebarOpen(false)} aria-label="Close menu">
            <X size={16} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item, i) => {
            if (item.section) {
              if (item.adminOnly && user?.role !== 'admin') return null
              return <div key={i} className="sidebar-section-label">{item.section}</div>
            }
            if (item.adminOnly && user?.role !== 'admin') return null
            const Icon = item.icon
            const isActive = location.pathname === item.path || (item.path === '/documents' && location.pathname.startsWith('/documents/'))
            return (
              <button key={item.path} className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => handleNav(item.path)} id={`nav-${item.label.replace(/\s+/g, '-').toLowerCase()}`}>
                <Icon className="nav-icon" size={16} />
                {item.label}
              </button>
            )
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="user-card">
            <div className="user-avatar">{user?.full_name?.[0] || user?.username?.[0] || 'U'}</div>
            <div className="user-info">
              <div className="user-name">{user?.full_name || user?.username}</div>
              <div className="user-role">{user?.role}</div>
            </div>
            <button className="logout-btn" onClick={logout} title="Logout" id="btn-logout">
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main area */}
      <div className="main-area">
        <header className="header">
          <button className="mobile-menu-btn" onClick={() => setSidebarOpen(true)} aria-label="Open menu">
            <Menu size={16} />
          </button>
          <span className="header-title">{currentPage}</span>
          <div className="header-right">
            <span className="header-badge badge-success">
              <span className="pulse-dot" />
              Operational
            </span>
            <span className="badge badge-blue">{user?.department || user?.role}</span>
          </div>
        </header>
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
