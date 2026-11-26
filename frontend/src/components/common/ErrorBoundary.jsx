import { Component } from 'react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, info) {
    console.error('ErrorBoundary caught:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexDirection: 'column', gap: 16, background: 'var(--bg-base)', color: 'var(--text-primary)',
          fontFamily: 'var(--font)'
        }}>
          <div style={{ fontSize: 48, opacity: 0.5 }}>⚠️</div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Something went wrong</h2>
          <p style={{ color: 'var(--text-secondary)', maxWidth: 400, textAlign: 'center', fontSize: 14 }}>
            An unexpected error occurred. Please refresh the page or contact support.
          </p>
          <code style={{
            fontSize: 12, color: 'var(--danger)', background: 'var(--bg-card)',
            padding: '8px 16px', borderRadius: 8, maxWidth: 500, overflow: 'auto'
          }}>
            {this.state.error?.message}
          </code>
          <button
            className="btn btn-primary"
            onClick={() => window.location.reload()}
            style={{ marginTop: 8 }}
          >
            ↻ Reload Page
          </button>
        </div>
      )
    }

    return this.props.children
  }
}
