import { useEffect, useState } from 'react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts'
import { getAnalyticsTrends, getRiskDistribution } from '../services/api'
import { TrendingUp, ShieldAlert, BarChart3 } from 'lucide-react'

const tooltipStyle = {
  background: '#0f172a',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: 10,
  color: '#f8fafc',
  fontSize: 12,
}

export default function AnalyticsPage() {
  const [trends, setTrends] = useState([])
  const [riskDist, setRiskDist] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([getAnalyticsTrends(12), getRiskDistribution()])
      .then(([tr, rd]) => {
        setTrends(tr.data.trends)
        const dist = rd.data.risk_distribution
        setRiskDist([
          { name: 'Low (<20)', value: dist.low, fill: '#10b981' },
          { name: 'Medium (20-40)', value: dist.medium, fill: '#f59e0b' },
          { name: 'High (40-70)', value: dist.high, fill: '#f97316' },
          { name: 'Critical (>70)', value: dist.critical, fill: '#ef4444' },
        ])
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="loading-overlay"><div className="spinner" style={{ width: 36, height: 36 }} /></div>

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>Enterprise Analytics</h1>
        <p>In-depth analysis of processing volume, risk metrics, and system performance</p>
      </div>

      <div className="grid-2">
        <div className="card" style={{ gridColumn: '1 / -1' }}>
          <div className="card-header"><div className="card-title"><TrendingUp size={15} style={{ color: 'var(--accent-light)' }} /> 12-Month Processing Volume</div></div>
          <ResponsiveContainer width="100%" height={290}>
            <AreaChart data={trends}>
              <defs>
                <linearGradient id="gradVol" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="month" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Area type="monotone" dataKey="document_count" stroke="#6366f1" fill="url(#gradVol)" strokeWidth={2} name="Documents Processed" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="card-header"><div className="card-title"><ShieldAlert size={15} style={{ color: 'var(--warning)' }} /> Risk Distribution Profile</div></div>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={riskDist} margin={{ top: 20, right: 20, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip cursor={{ fill: 'rgba(255,255,255,0.04)' }} contentStyle={tooltipStyle} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {riskDist.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="card-header"><div className="card-title"><BarChart3 size={15} style={{ color: 'var(--accent2)' }} /> Average Risk Score Trend</div></div>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={trends}>
              <defs>
                <linearGradient id="gradRisk" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="month" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis domain={[0, 100]} stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Area type="monotone" dataKey="avg_risk_score" stroke="#06b6d4" fill="url(#gradRisk)" strokeWidth={2} name="Avg Risk Score" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
