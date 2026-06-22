import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import api from '../utils/api'
import { useCart } from '../context/CartContext'
import CarbonBadge from '../components/CarbonBadge'
import { formatCarbon, carbonEquivalent, CARBON_LABELS, getCarbonLabel } from '../utils/carbon'
import toast from 'react-hot-toast'

export default function ProductDetail() {
  const { id }            = useParams()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [qty,     setQty]     = useState(1)
  const { addToCart }         = useCart()

  useEffect(() => {
    api.get(`/products/${id}`)
      .then(r => setProduct(r.data.product))
      .finally(() => setLoading(false))
  }, [id])

  if (loading)  return <div className="text-center py-20 text-gray-400">Loading...</div>
  if (!product) return <div className="text-center py-20 text-red-400">Product not found.</div>

  const label = getCarbonLabel(product.carbonGramsPerUnit)
  const meta  = CARBON_LABELS[label]
  const equiv = carbonEquivalent(product.carbonGramsPerUnit * qty)
  const totalCarbon = product.carbonGramsPerUnit * qty

  const handleAdd = () => {
    for (let i = 0; i < qty; i++) addToCart(product)
    toast.success(`${qty}× ${product.name} added to cart`)
  }

  const breakdown = product.carbonBreakdown || {}
  const totalBD = Object.values(breakdown).reduce((a, b) => a + b, 0)

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="grid md:grid-cols-2 gap-10">

        {/* Image */}
        <div className="card overflow-hidden h-80 md:h-auto">
          {product.image
            ? <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
            : <div className="w-full h-full flex items-center justify-center text-8xl">📦</div>}
        </div>

        {/* Info */}
        <div className="flex flex-col gap-4">
          <div>
            <p className="text-gray-400 text-sm capitalize">{product.category}</p>
            <h1 className="text-2xl font-bold mt-1">{product.name}</h1>
            {product.brand && <p className="text-gray-400 text-sm mt-1">by {product.brand}</p>}
          </div>

          <div className="flex items-center gap-3">
            <span className="text-3xl font-bold text-leaf">₹{product.price}</span>
            <CarbonBadge grams={product.carbonGramsPerUnit} size="lg" />
          </div>

          <p className="text-gray-300 text-sm leading-relaxed">{product.description}</p>

          {/* Eco badges */}
          {product.ecoBadges?.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {product.ecoBadges.map(b => (
                <span key={b} className="text-xs bg-forest/40 text-leaf px-2 py-1 rounded-full border border-leaf/20">
                  🌿 {b}
                </span>
              ))}
            </div>
          )}

          {/* Qty + Add */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-white/5 rounded-xl p-1">
              <button onClick={() => setQty(q => Math.max(1, q - 1))} className="w-8 h-8 rounded-lg hover:bg-white/10 transition">−</button>
              <span className="w-6 text-center font-medium">{qty}</span>
              <button onClick={() => setQty(q => Math.min(product.stock, q + 1))} className="w-8 h-8 rounded-lg hover:bg-white/10 transition">+</button>
            </div>
            <button onClick={handleAdd} disabled={product.stock === 0} className="btn-primary flex-1">
              {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
            </button>
          </div>

          {/* Blockchain verified */}
          {product.blockchainVerified && (
            <div className="flex items-center gap-2 text-sm text-blue-400 bg-blue-500/10 px-3 py-2 rounded-xl border border-blue-500/20">
              ⛓ Carbon data verified on Ethereum
            </div>
          )}
        </div>
      </div>

      {/* Carbon Details */}
      <div className="mt-10 grid md:grid-cols-2 gap-6">
        <div className="card p-5">
          <h3 className="font-semibold mb-4">🌍 Carbon Footprint Breakdown</h3>
          {totalBD > 0 ? (
            <div className="space-y-3">
              {Object.entries(breakdown).map(([key, val]) => val > 0 && (
                <div key={key}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="capitalize text-gray-300">{key}</span>
                    <span className="text-gray-400">{formatCarbon(val)}</span>
                  </div>
                  <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${(val / totalBD) * 100}%`, backgroundColor: meta.color }}
                    />
                  </div>
                </div>
              ))}
              <div className="pt-2 border-t border-white/5 flex justify-between font-semibold">
                <span>Total</span>
                <span className={meta.text}>{formatCarbon(product.carbonGramsPerUnit)}</span>
              </div>
            </div>
          ) : (
            <p className="text-gray-400 text-sm">No breakdown available.</p>
          )}
        </div>

        <div className="card p-5">
          <h3 className="font-semibold mb-4">♻️ Impact of {qty > 1 ? `${qty} units` : 'this purchase'}</h3>
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="text-2xl">🚗</span>
              <div>
                <p className="font-medium">{equiv.km} km driven</p>
                <p className="text-xs text-gray-400">Equivalent car travel ({formatCarbon(totalCarbon)})</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-2xl">🌲</span>
              <div>
                <p className="font-medium">{equiv.trees} trees for 1 year</p>
                <p className="text-xs text-gray-400">Trees needed to offset this carbon</p>
              </div>
            </div>
            <div className="p-3 rounded-xl border mt-3" style={{ borderColor: meta.color + '40', background: meta.color + '10' }}>
              <p className={`text-sm font-medium ${meta.text}`}>
                {label === 'low'       && '✅ Great choice! This product has a low carbon impact.'}
                {label === 'medium'    && '⚠️ Moderate impact. Consider if there\'s an eco alternative.'}
                {label === 'high'      && '🔶 High carbon product. Look for low-carbon alternatives.'}
                {label === 'very-high' && '🚨 Very high carbon. This significantly impacts your footprint.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
