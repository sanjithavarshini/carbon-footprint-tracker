import { useEffect, useState } from 'react'
import api from '../utils/api'
import { formatCarbon, ecoScoreColor } from '../utils/carbon'

const MEDALS = ['🥇', '🥈', '🥉']

export default function Leaderboard() {
  const [leaders, setLeaders] = useState([])
  const [stats, setStats]     = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/carbon/leaderboard'),
      api.get('/carbon/stats'),
    ]).then(([l, s]) => {
      setLeaders(l.data.leaderboard)
      setStats(s.data.stats)
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="text-center py-20 text-gray-400">Loading...</div>

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold mb-2">🏆 Eco Leaderboard</h1>
        <p className="text-gray-400">Top shoppers ranked by sustainability score</p>
      </div>

      {/* Global stats */}
      {stats && (
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Total Orders',  value: stats.totalOrders },
            { label: 'CO₂ Tracked',   value: formatCarbon(stats.totalCarbonGrams) },
            { label: 'Users',         value: stats.userCount },
          ].map(s => (
            <div key={s.label} className="card p-4 text-center">
              <div className="text-lg font-bold text-leaf">{s.value}</div>
              <div className="text-xs text-gray-400 mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Top 3 podium */}
      {leaders.length >= 3 && (
        <div className="flex items-end justify-center gap-4 mb-8">
          {[leaders[1], leaders[0], leaders[2]].map((u, i) => {
            const rank   = [2, 1, 3][i]
            const height = [20, 28, 16][i]
            const medal  = MEDALS[rank - 1]
            return (
              <div key={u._id} className="flex flex-col items-center gap-2" style={{ marginBottom: i === 1 ? 0 : 0 }}>
                <div className="text-2xl">{medal}</div>
                <div className="w-10 h-10 rounded-full bg-leaf/20 flex items-center justify-center text-lg font-bold text-leaf">
                  {u.name.charAt(0)}
                </div>
                <div className="text-xs font-medium text-center max-w-[80px] truncate">{u.name}</div>
                <div className={`text-xs font-bold ${ecoScoreColor(u.ecoScore)}`}>{u.ecoScore}</div>
                <div
                  className="w-16 rounded-t-lg border border-white/10"
                  style={{
                    height: `${height * 4}px`,
                    background: rank === 1 ? 'linear-gradient(to top, #1a6b3c, #4ade80)' :
                                rank === 2 ? 'linear-gradient(to top, #374151, #6b7280)' :
                                             'linear-gradient(to top, #92400e, #d97706)',
                  }}
                />
              </div>
            )
          })}
        </div>
      )}

      {/* Full table */}
      <div className="card overflow-hidden">
        <div className="grid grid-cols-[40px_1fr_80px_80px_80px] gap-3 px-5 py-3 text-xs text-gray-400 border-b border-white/5 font-medium">
          <span>#</span><span>User</span><span className="text-center">Eco Score</span><span className="text-center">CO₂</span><span className="text-center">Orders</span>
        </div>
        {leaders.map((u, i) => (
          <div key={u._id} className="grid grid-cols-[40px_1fr_80px_80px_80px] gap-3 px-5 py-4 items-center border-b border-white/5 last:border-0 hover:bg-white/[0.02]">
            <span className="text-sm font-bold text-gray-400">{i < 3 ? MEDALS[i] : i + 1}</span>
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-full bg-leaf/20 flex items-center justify-center text-sm font-bold text-leaf flex-shrink-0">
                {u.name.charAt(0)}
              </div>
              <span className="text-sm font-medium truncate">{u.name}</span>
            </div>
            <div className={`text-center text-sm font-bold ${ecoScoreColor(u.ecoScore)}`}>{u.ecoScore}</div>
            <div className="text-center text-xs text-gray-400">{formatCarbon(u.totalCarbonGrams)}</div>
            <div className="text-center text-xs text-gray-400">{u.totalOrders}</div>
          </div>
        ))}
        {leaders.length === 0 && (
          <div className="text-center py-10 text-gray-400">No data yet. Be the first to shop!</div>
        )}
      </div>
    </div>
  )
}
