import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import CarbonBadge from './CarbonBadge'
import toast from 'react-hot-toast'

export default function ProductCard({ product }) {
  const { addToCart } = useCart()

  const handleAdd = (e) => {
    e.preventDefault()
    addToCart(product)
    toast.success(`${product.name} added to cart`)
  }

  return (
    <Link to={`/products/${product._id}`} className="card group flex flex-col overflow-hidden
         hover:border-leaf/20 transition-all duration-200 hover:-translate-y-0.5">

      {/* Image */}
      <div className="relative h-48 overflow-hidden bg-white/5">
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl">📦</div>
        )}
        {product.blockchainVerified && (
          <span className="absolute top-2 right-2 bg-blue-500/80 text-white text-xs px-2 py-0.5 rounded-full">
            ⛓ Verified
          </span>
        )}
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1 gap-2">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-medium text-sm text-white line-clamp-2 flex-1">{product.name}</h3>
          <span className="text-leaf font-semibold text-sm whitespace-nowrap">₹{product.price}</span>
        </div>

        <CarbonBadge grams={product.carbonGramsPerUnit} />

        {product.ecoBadges?.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {product.ecoBadges.slice(0, 3).map(b => (
              <span key={b} className="text-[10px] bg-forest/40 text-leaf/80 px-1.5 py-0.5 rounded-full">
                {b}
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center gap-1 text-xs text-gray-400 mt-auto">
          <span>⭐ {product.avgRating?.toFixed(1) || '—'}</span>
          <span className="opacity-40">•</span>
          <span>{product.numReviews} reviews</span>
          <span className="opacity-40">•</span>
          <span className={product.stock > 0 ? 'text-green-400' : 'text-red-400'}>
            {product.stock > 0 ? `${product.stock} left` : 'Out of stock'}
          </span>
        </div>

        <button
          onClick={handleAdd}
          disabled={product.stock === 0}
          className="btn-primary w-full text-sm mt-1"
        >
          Add to Cart
        </button>
      </div>
    </Link>
  )
}
