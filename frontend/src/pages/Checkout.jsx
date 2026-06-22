import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'
import { formatCarbon } from '../utils/carbon'
import toast from 'react-hot-toast'

export default function Checkout() {
  const { cart, totalPrice, totalCarbon, clearCart } = useCart()
  const { user } = useAuth()
  const navigate  = useNavigate()
  const [loading, setLoading] = useState(false)

  const [form, setForm] = useState({
    fullName: user?.name || '',
    address: '', city: '', state: '', pincode: '', country: 'India',
    paymentMethod: 'COD',
  })

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async () => {
    if (!form.fullName || !form.address || !form.city || !form.pincode)
      return toast.error('Please fill all address fields')

    setLoading(true)
    try {
      const orderItems = cart.map(item => ({
        product:     item._id,
        name:        item.name,
        image:       item.image,
        price:       item.price,
        quantity:    item.qty,
        carbonGrams: item.carbonGramsPerUnit * item.qty,
      }))

      const { data } = await api.post('/orders', {
        orderItems,
        shippingAddress: {
          fullName: form.fullName,
          address:  form.address,
          city:     form.city,
          state:    form.state,
          pincode:  form.pincode,
          country:  form.country,
        },
        paymentMethod: form.paymentMethod,
      })

      clearCart()
      toast.success('Order placed successfully! 🎉')
      navigate(`/orders/${data.order._id}`)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Order failed')
    } finally {
      setLoading(false)
    }
  }

  const shipping = totalPrice > 500 ? 0 : 49
  const tax = +(totalPrice * 0.18).toFixed(2)
  const grand = +(totalPrice + shipping + tax).toFixed(2)

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold mb-8">Checkout</h1>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Shipping form */}
        <div className="card p-6 space-y-4">
          <h2 className="font-semibold text-lg">Shipping Address</h2>
          <input name="fullName" value={form.fullName} onChange={handleChange} placeholder="Full Name" className="input" />
          <input name="address"  value={form.address}  onChange={handleChange} placeholder="Address"   className="input" />
          <div className="grid grid-cols-2 gap-3">
            <input name="city"   value={form.city}    onChange={handleChange} placeholder="City"    className="input" />
            <input name="state"  value={form.state}   onChange={handleChange} placeholder="State"   className="input" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input name="pincode" value={form.pincode} onChange={handleChange} placeholder="Pincode" className="input" />
            <input name="country" value={form.country} onChange={handleChange} placeholder="Country" className="input" />
          </div>

          <h2 className="font-semibold text-lg pt-2">Payment Method</h2>
          <div className="space-y-2">
            {['COD', 'UPI', 'Card'].map(m => (
              <label key={m} className="flex items-center gap-3 cursor-pointer p-3 rounded-xl border border-white/5 hover:border-leaf/30 transition">
                <input type="radio" name="paymentMethod" value={m}
                  checked={form.paymentMethod === m} onChange={handleChange}
                  className="accent-green-400" />
                <span className="text-sm">{m === 'COD' ? '💵 Cash on Delivery' : m === 'UPI' ? '📱 UPI' : '💳 Credit/Debit Card'}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Order summary */}
        <div className="space-y-4">
          <div className="card p-5">
            <h2 className="font-semibold mb-4">Order Summary ({cart.length} items)</h2>
            <div className="space-y-2 mb-4">
              {cart.map(i => (
                <div key={i._id} className="flex justify-between text-sm">
                  <span className="text-gray-400 truncate mr-2">{i.name} ×{i.qty}</span>
                  <span>₹{(i.price * i.qty).toFixed(0)}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-white/5 pt-3 space-y-1.5 text-sm">
              <div className="flex justify-between"><span className="text-gray-400">Subtotal</span><span>₹{totalPrice.toFixed(0)}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">Shipping</span><span>{shipping === 0 ? <span className="text-leaf">Free</span> : `₹${shipping}`}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">GST 18%</span><span>₹{tax}</span></div>
              <div className="flex justify-between font-bold text-base pt-2 border-t border-white/5">
                <span>Total</span><span className="text-leaf">₹{grand}</span>
              </div>
            </div>
          </div>

          {/* Carbon preview */}
          <div className="card p-4 border-leaf/20 bg-leaf/5">
            <div className="flex items-center gap-2 mb-1">
              <span>🌍</span>
              <span className="font-medium text-sm">Carbon Footprint</span>
            </div>
            <div className="text-xl font-bold text-leaf">{formatCarbon(totalCarbon)}</div>
            <p className="text-xs text-gray-400 mt-1">This will be recorded on the Ethereum blockchain after order placement.</p>
          </div>

          <button
            onClick={handleSubmit}
            disabled={loading || cart.length === 0}
            className="btn-primary w-full py-3 text-base"
          >
            {loading ? 'Placing Order...' : `Place Order · ₹${grand}`}
          </button>
        </div>
      </div>
    </div>
  )
}
