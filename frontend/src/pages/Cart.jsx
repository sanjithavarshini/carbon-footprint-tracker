import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import CarbonBadge from '../components/CarbonBadge'
import { formatCarbon, carbonEquivalent } from '../utils/carbon'

export default function Cart() {
  const { cart, totalItems, totalPrice, totalCarbon, removeItem, updateQty } = useCart()
  const equiv = carbonEquivalent(totalCarbon)

  if (cart.length === 0) return (
    <div className="max-w-2xl mx-auto px-4 py-24 text-center">
      <div className="text-6xl mb-4">🛒</div>
      <h2 className="text-xl font-bold mb-2">Your cart is empty</h2>
      <p className="text-gray-400 mb-6">Add some eco-friendly products!</p>
      <Link to="/products" className="btn-primary">Browse Products</Link>
    </div>
  )

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold mb-6">Shopping Cart ({totalItems} items)</h1>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Items */}
        <div className="md:col-span-2 space-y-3">
          {cart.map(item => (
            <div key={item._id} className="card p-4 flex gap-4 items-start">
              <div className="w-16 h-16 rounded-lg overflow-hidden bg-white/5 flex-shrink-0">
                {item.image
                  ? <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  : <div className="w-full h-full flex items-center justify-center text-2xl">📦</div>}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{item.name}</p>
                <CarbonBadge grams={item.carbonGramsPerUnit * item.qty} showGrams />
                <div className="flex items-center gap-3 mt-2">
                  <div className="flex items-center gap-1 bg-white/5 rounded-lg p-0.5">
                    <button onClick={() => updateQty(item._id, item.qty - 1)} className="w-7 h-7 rounded hover:bg-white/10 transition text-sm">−</button>
                    <span className="w-5 text-center text-sm">{item.qty}</span>
                    <button onClick={() => updateQty(item._id, item.qty + 1)} className="w-7 h-7 rounded hover:bg-white/10 transition text-sm">+</button>
                  </div>
                  <span className="text-leaf font-semibold">₹{(item.price * item.qty).toFixed(0)}</span>
                  <button onClick={() => removeItem(item._id)} className="text-red-400 hover:text-red-300 text-xs ml-auto">Remove</button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="space-y-4">
          <div className="card p-5">
            <h3 className="font-semibold mb-4">Order Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-gray-400">Subtotal</span><span>₹{totalPrice.toFixed(0)}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">Shipping</span><span>{totalPrice > 500 ? <span className="text-leaf">Free</span> : '₹49'}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">GST (18%)</span><span>₹{(totalPrice * 0.18).toFixed(0)}</span></div>
              <div className="pt-3 border-t border-white/5 flex justify-between font-bold text-base">
                <span>Total</span>
                <span className="text-leaf">₹{(totalPrice * 1.18 + (totalPrice > 500 ? 0 : 49)).toFixed(0)}</span>
              </div>
            </div>
          </div>

          {/* Carbon summary */}
          <div className="card p-5 border-leaf/20">
            <h3 className="font-semibold mb-3 text-leaf">🌍 Carbon Impact</h3>
            <div className="text-2xl font-bold text-white mb-1">{formatCarbon(totalCarbon)}</div>
            <p className="text-xs text-gray-400 mb-3">≈ {equiv.km} km car travel</p>
            <div className="h-2 bg-white/5 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-green-400 to-orange-400 rounded-full transition-all"
                style={{ width: `${Math.min(100, (totalCarbon / 50000) * 100)}%` }}
              />
            </div>
          </div>

          <Link to="/checkout" className="btn-primary w-full text-center block">
            Proceed to Checkout →
          </Link>
        </div>
      </div>
    </div>
  )
}
