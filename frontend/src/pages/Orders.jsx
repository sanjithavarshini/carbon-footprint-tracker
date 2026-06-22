import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../utils/api'
import { formatCarbon } from '../utils/carbon'
import CarbonBadge from '../components/CarbonBadge'

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/orders/my').then(r => setOrders(r.data.orders)).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="text-center py-20 text-gray-400">Loading orders...</div>

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold mb-6">My Orders</h1>

      {orders.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <div className="text-5xl mb-4">📦</div>
          <p>No orders yet.</p>
          <Link to="/products" className="btn-primary mt-4 inline-block">Start Shopping</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <Link to={`/orders/${order._id}`} key={order._id}
              className="card p-4 flex items-center gap-4 hover:border-leaf/20 transition">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className="font-medium text-sm">#{order._id.slice(-8).toUpperCase()}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${
                    order.status === 'delivered' ? 'bg-green-500/20 text-green-400' :
                    order.status === 'cancelled' ? 'bg-red-500/20 text-red-400' :
                    'bg-yellow-500/20 text-yellow-400'
                  }`}>{order.status}</span>
                  {order.blockchainRecorded && <span className="text-xs text-blue-400">⛓ On-chain</span>}
                </div>
                <p className="text-xs text-gray-400">{new Date(order.createdAt).toLocaleDateString('en-IN')}</p>
                <CarbonBadge grams={order.totalCarbonGrams} className="mt-1" />
              </div>
              <div className="text-right">
                <div className="text-leaf font-bold">₹{order.totalPrice}</div>
                <div className="text-xs text-gray-400">{order.orderItems.length} items</div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
