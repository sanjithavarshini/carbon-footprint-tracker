import { useEffect, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts'
import api from '../utils/api'
import { useAuth } from '../context/AuthContext'
import { formatCarbon, ecoScoreColor, carbonEquivalent } from '../utils/carbon'

export default function Dashboard() {
  const { user }      = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/carbon/my').then(r => setData(r.data)).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="text-center py-20 text-gray-400">Loading dashboard...</div>

  const stats = data?.user || {}
  const equiv = carbonEquivalent(stats.totalCarbonGrams || 0)
  const scoreColor = ecoScoreColor(stats.ecoScore || 100)

  const monthlyData = Object.entries(data?.monthlyCarbon || {})
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-6)
    .map(([month, grams]) => ({ month: month.slice(5), co2kg: +(grams / 1000).toFixed(2) }))

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 rounded-full bg-leaf/20 flex items-center justify-center text-2xl">🌿</div>
        <div>
          <h1 className="text-2xl font-bold">My Carbon Dashboard</h1>
          <p className="text-gray-400 text-sm">Welcome back, {user?.name}</p>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Eco Score',      value: stats.ecoScore || 100, unit: '/100', color: scoreColor, icon: '🏆' },
          { label: 'Total CO₂',      value: formatCarbon(stats.totalCarbonGrams || 0), color: 'text-white', icon: '🌍' },
          { label: 'Total Orders',   value: stats.totalOrders || 0, color: 'text-white', icon: '📦' },
          { label: 'Trees to Offset',value: equiv.trees, color: 'text-green-400', icon: '🌲' },
        ].map(s => (
          <div key={s.label} className="card p-4 text-center">
            <div className="text-2xl mb-1">{s.icon}</div>
            <div className={`text-xl font-bold ${s.color}`}>{s.value}{s.unit || ''}</div>
            <div className="text-xs text-gray-400 mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Monthly chart */}
      {monthlyData.length > 0 && (
        <div className="card p-5 mb-6">
          <h3 className="font-semibold mb-5">📊 Monthly CO₂ (kg)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={monthlyData}>
              <XAxis dataKey="month" tick={{ fill: '#9ca3af', fontSize: 12 }} />
              <YAxis tick={{ fill: '#9ca3af', fontSize: 12 }} />
              <Tooltip
                contentStyle={{ background: '#111f13', border: '1px solid #2d9e5f', borderRadius: 8 }}
                labelStyle={{ color: '#fff' }}
              />
              <Bar dataKey="co2kg" fill="#4ade80" radius={[4, 4, 0, 0]} name="kg CO₂" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Eco score bar */}
      <div className="card p-5 mb-6">
        <div className="flex justify-between mb-2">
          <h3 className="font-semibold">🌿 Eco Score</h3>
          <span className={`font-bold ${scoreColor}`}>{stats.ecoScore || 100}/100</span>
        </div>
        <div className="h-3 bg-white/5 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-1000"
            style={{
              width: `${stats.ecoScore || 100}%`,
              background: `linear-gradient(90deg, #ef4444, #f97316, #4ade80)`,
              backgroundSize: '200%',
              backgroundPosition: `${100 - (stats.ecoScore || 100)}% 0`,
            }}
          />
        </div>
        <p className="text-xs text-gray-400 mt-2">
          Score decreases by 1 point per 500g CO₂. Shop eco-friendly products to maintain your score!
        </p>
      </div>

      {/* Recent on-chain orders */}
      {data?.orders?.length > 0 && (
        <div className="card p-5">
          <h3 className="font-semibold mb-4">⛓ Blockchain-Recorded Orders</h3>
          <div className="space-y-3">
            {data.orders.slice(0, 5).map(o => (
              <div key={o._id} className="flex justify-between items-center text-sm py-2 border-b border-white/5 last:border-0">
                <div>
                  <span className="font-medium">#{o._id.slice(-8).toUpperCase()}</span>
                  <span className="text-gray-400 ml-2 text-xs">{new Date(o.createdAt).toLocaleDateString('en-IN')}</span>
                </div>
                <div className="text-right">
                  <div className="text-leaf">{formatCarbon(o.totalCarbonGrams)}</div>
                  {o.blockchainVerified && <div className="text-xs text-blue-400">✅ Verified</div>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
