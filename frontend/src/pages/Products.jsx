import { useEffect, useState, useCallback } from 'react'
import api from '../utils/api'
import ProductCard from '../components/ProductCard'

const CATEGORIES = ['all', 'electronics', 'clothing', 'food', 'furniture', 'books', 'sports', 'beauty', 'other']
const CARBON_LABELS = ['all', 'low', 'medium', 'high', 'very-high']
const SORT_OPTIONS = [
  { value: 'createdAt',  label: 'Newest' },
  { value: 'carbonAsc',  label: '🌿 Lowest Carbon' },
  { value: 'carbonDesc', label: '🔴 Highest Carbon' },
  { value: 'priceAsc',   label: 'Price: Low→High' },
  { value: 'priceDesc',  label: 'Price: High→Low' },
  { value: 'rating',     label: 'Top Rated' },
]

export default function Products() {
  const [products,  setProducts]  = useState([])
  const [total,     setTotal]     = useState(0)
  const [page,      setPage]      = useState(1)
  const [pages,     setPages]     = useState(1)
  const [loading,   setLoading]   = useState(false)

  const [keyword,  setKeyword]  = useState('')
  const [category, setCategory] = useState('all')
  const [carbon,   setCarbon]   = useState('all')
  const [sortBy,   setSortBy]   = useState('createdAt')

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page, limit: 12, sortBy })
      if (keyword)             params.set('keyword', keyword)
      if (category !== 'all')  params.set('category', category)
      if (carbon   !== 'all')  params.set('carbonLabel', carbon)

      const { data } = await api.get(`/products?${params}`)
      setProducts(data.products)
      setTotal(data.total)
      setPages(data.pages)
    } finally {
      setLoading(false)
    }
  }, [page, keyword, category, carbon, sortBy])

  useEffect(() => { fetchProducts() }, [fetchProducts])
  useEffect(() => { setPage(1) }, [keyword, category, carbon, sortBy])

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold mb-6">All Products <span className="text-gray-400 text-base font-normal">({total})</span></h1>

      {/* Filters */}
      <div className="card p-4 mb-8 flex flex-wrap gap-3 items-end">
        <input
          value={keyword}
          onChange={e => setKeyword(e.target.value)}
          placeholder="Search products..."
          className="input flex-1 min-w-[200px]"
        />
        <select value={category} onChange={e => setCategory(e.target.value)} className="input w-auto">
          {CATEGORIES.map(c => <option key={c} value={c}>{c === 'all' ? 'All Categories' : c}</option>)}
        </select>
        <select value={carbon} onChange={e => setCarbon(e.target.value)} className="input w-auto">
          {CARBON_LABELS.map(c => <option key={c} value={c}>{c === 'all' ? 'All Carbon Levels' : `🌿 ${c}`}</option>)}
        </select>
        <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="input w-auto">
          {SORT_OPTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="text-center py-20 text-gray-400">Loading products...</div>
      ) : products.length === 0 ? (
        <div className="text-center py-20 text-gray-400">No products found.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {products.map(p => <ProductCard key={p._id} product={p} />)}
        </div>
      )}

      {/* Pagination */}
      {pages > 1 && (
        <div className="flex justify-center gap-2 mt-10">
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
