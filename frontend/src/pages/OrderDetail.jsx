import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import api from '../utils/api'
import { formatCarbon } from '../utils/carbon'
import CarbonBadge from '../components/CarbonBadge'
import toast from 'react-hot-toast'

const STATUS_COLORS = {
  pending:   'text-yellow-400 bg-yellow-400/10',
  confirmed: 'text-blue-400 bg-blue-400/10',
  shipped:   'text-purple-400 bg-purple-400/10',
  delivered: 'text-green-400 bg-green-400/10',
  cancelled: 'text-red-400 bg-red-400/10',
}

export default function OrderDetail() {
  const { id }            = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [recording, setRecording] = useState(false)

  useEffect(() => {
    api.get(`/orders/${id}`).then(r => setOrder(r.data.order)).finally(() => setLoading(false))
  }, [id])

  const recordOnBlockchain = async () => {
    setRecording(true)
    try {
      const { data } = await api.post('/carbon/record', { orderId: id })
      toast.success('Carbon data recorded on blockchain! ⛓')
      // Update local order state
      setOrder(o => ({ ...o, blockchainRecorded: true, blockchainTxHash: data.txHash }))
    } catch (err) {
      toast.error(err.response?.data?.message || 'Blockchain recording failed')
    } finally {
      setRecording(false)
    }
  }

  if (loading) return <div className="text-center py-20 text-gray-400">Loading...</div>
  if (!order)  return <div className="text-center py-20 text-red-400">Order not found.</div>

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold">Order #{order._id.slice(-8).toUpperCase()}</h1>
          <p className="text-gray-400 text-sm">{new Date(order.createdAt).toLocaleDateString('en-IN', { dateStyle: 'long' })}</p>
        </div>
        <span className={`text-sm font-medium px-3 py-1 rounded-full capitalize ${STATUS_COLORS[order.status]}`}>
          {order.status}
        </span>
      </div>

      {/* Items */}
      <div className="card p-5 mb-5">
        <h3 className="font-semibold mb-4">Items</h3>
        <div className="space-y-3">
          {order.orderItems.map((item, i) => (
            <div key={i} className="flex gap-3 items-center">
              <div className="w-12 h-12 rounded-lg overflow-hidden bg-white/5 flex-shrink-0">
                {item.image ? <img src={item.image} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center">📦</div>}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{item.name}</p>
                <p className="text-xs text-gray-400">Qty: {item.quantity} · {formatCarbon(item.carbonGrams)}</p>
              </div>
              <span className="text-leaf font-medium">₹{(item.price * item.quantity).toFixed(0)}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-5 mb-5">
        {/* Carbon */}
        <div className="card p-5">
          <h3 className="font-semibold mb-3">🌍 Carbon Footprint</h3>
          <div className="text-2xl font-bold text-leaf">{formatCarbon(order.totalCarbonGrams)}</div>
          <CarbonBadge grams={order.totalCarbonGrams} className="mt-2" />
        </div>

        {/* Shipping */}
        <div className="card p-5">
          <h3 className="font-semibold mb-3">📦 Shipping</h3>
          <p className="text-sm text-gray-300">{order.shippingAddress?.fullName}</p>
          <p className="text-sm text-gray-400">{order.shippingAddress?.address}</p>
          <p className="text-sm text-gray-400">{order.shippingAddress?.city}, {order.shippingAddress?.state} {order.shippingAddress?.pincode}</p>
        </div>
      </div>

      {/* Blockchain */}
      <div className="card p-5 mb-5">
        <h3 className="font-semibold mb-4">⛓ Blockchain Verification</h3>
        {order.blockchainRecorded ? (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-green-400 text-sm">
              ✅ Carbon data recorded on Ethereum
            </div>
            {order.blockchainTxHash && (
              <div>
                <p className="text-xs text-gray-400">Transaction Hash:</p>
                <p className="text-xs font-mono text-blue-400 break-all">{order.blockchainTxHash}</p>
              </div>
            )}
            {order.blockchainVerified && (
              <div className="text-blue-400 text-sm">🔵 Verified by admin</div>
            )}
          </div>
        ) : (
          <div>
            <p className="text-sm text-gray-400 mb-3">
              Record this order's carbon footprint permanently on the Ethereum blockchain for full transparency.
            </p>
            <button onClick={recordOnBlockchain} disabled={recording} className="btn-primary">
              {recording ? 'Recording...' : '⛓ Record on Blockchain'}
            </button>
          </div>
        )}
      </div>

      {/* Totals */}
      <div className="card p-5">
        <h3 className="font-semibold mb-3">Payment</h3>
        <div className="space-y-1.5 text-sm">
          <div className="flex justify-between"><span className="text-gray-400">Method</span><span>{order.paymentMethod}</span></div>
          <div className="flex justify-between"><span className="text-gray-400">Shipping</span><span>₹{order.shippingPrice}</span></div>
          <div className="flex justify-between"><span className="text-gray-400">Tax</span><span>₹{order.taxPrice}</span></div>
          <div className="flex justify-between font-bold text-base pt-2 border-t border-white/5">
            <span>Total</span><span className="text-leaf">₹{order.totalPrice}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
