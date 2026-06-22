import { useEffect, useState } from 'react'
import api from '../../utils/api'
import { formatCarbon } from '../../utils/carbon'
import toast from 'react-hot-toast'

const STATUS_OPTIONS = ['pending','confirmed','shipped','delivered','cancelled']
const STATUS_COLORS  = {
  pending:   'text-yellow-400 bg-yellow-400/10',
  confirmed: 'text-blue-400 bg-blue-400/10',
  shipped:   'text-purple-400 bg-purple-400/10',
  delivered: 'text-green-400 bg-green-400/10',
  cancelled: 'text-red-400 bg-red-400/10',
}

export default function AdminOrders() {
  const [orders,  setOrders]  = useState([])
  const [loading, setLoading] = useState(true)
  const [page,    setPage]    = useState(1)
  const [total,   setTotal]   = useState(0)

  const fetchOrders = () => {
    setLoading(true)
    api.get(`/orders?page=${page}&limit=20`)
      .then(r => { setOrders(r.data.orders); setTotal(r.data.total) })
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchOrders() }, [page])

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/orders/${id}/status`, { status })
      setOrders(os => os.map(o => o._id === id ? { ...o, status } : o))
      toast.success(`Order status → ${status}`)
    } catch {
      toast.error('Update failed')
    }
  }

  const verifyBlockchain = async (orderId) => {
    try {
      await api.post(`/carbon/verify-admin/${orderId}`)
      setOrders(os => os.map(o => o._id === orderId ? { ...o, blockchainVerified: true } : o))
      toast.success('Blockchain record verified ✅')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Verification failed')
    }
  }

  const pages = Math.ceil(total / 20)

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Admin — Orders</h1>
        <span className="text-gray-400 text-sm">Total: {total}</span>
      </div>

      {loading ? (
        <div className="text-center py-20 text-gray-400">Loading...</div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm min-w-[800px]">
            <thead className="border-b border-white/5">
              <tr className="text-left text-gray-400">
                <th className="px-4 py-3">Order ID</th>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Carbon</th>
                <th className="px-4 py-3">Blockchain</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(o => (
                <tr key={o._id} className="border-b border-white/5 hover:bg-white/[0.02]">
                  <td className="px-4 py-3 font-mono text-xs text-gray-400">#{o._id.slice(-8).toUpperCase()}</td>
                  <td className="px-4 py-3">
                    <div className="text-white">{o.user?.name || '—'}</div>
                    <div className="text-xs text-gray-400">{o.user?.email}</div>
                  </td>
                  <td className="px-4 py-3 text-gray-400 text-xs">
                    {new Date(o.createdAt).toLocaleDateString('en-IN')}
                  </td>
                  <td className="px-4 py-3 text-leaf font-medium">₹{o.totalPrice}</td>
                  <td className="px-4 py-3 text-xs text-gray-300">{formatCarbon(o.totalCarbonGrams)}</td>
                  <td className="px-4 py-3">
                    {o.blockchainVerified ? (
                      <span className="text-xs text-blue-400">✅ Verified</span>
                    ) : o.blockchainRecorded ? (
                      <button
                        onClick={() => verifyBlockchain(o._id)}
                        className="text-xs text-yellow-400 hover:text-yellow-300 border border-yellow-400/30 px-2 py-0.5 rounded-lg transition"
                      >
                        ⛓ Verify
                      </button>
                    ) : (
                      <span className="text-xs text-gray-500">Not recorded</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${STATUS_COLORS[o.status]}`}>
                      {o.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={o.status}
                      onChange={e => updateStatus(o._id, e.target.value)}
                      className="text-xs bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-white outline-none focus:border-leaf/50"
                    >
                      {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {pages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          {Array.from({ length: pages }, (_, i) => i + 1).map(n => (
            <button
              key={n}
              onClick={() => setPage(n)}
              className={`w-9 h-9 rounded-lg text-sm font-medium transition ${
                n === page ? 'bg-leaf text-black' : 'bg-white/5 text-gray-300 hover:bg-white/10'
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
