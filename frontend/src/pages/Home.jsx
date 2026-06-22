import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../utils/api'
import ProductCard from '../components/ProductCard'
import { formatCarbon } from '../utils/carbon'

export default function Home() {
  const [featured, setFeatured] = useState([])
  const [stats,    setStats]    = useState(null)

  useEffect(() => {
    api.get('/products?limit=4&sortBy=carbonAsc').then(r => setFeatured(r.data.products))
    api.get('/carbon/stats').then(r => setStats(r.data.stats))
  }, [])

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0d1a0f] via-[#122318] to-[#0d1a0f] py-24 px-4">
        {/* Background decoration */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 -left-20 w-96 h-96 bg-forest/20 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-0 w-72 h-72 bg-leaf/5 rounded-full blur-3xl" />
        </div>

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 bg-leaf/10 border border-leaf/20 rounded-full px-4 py-1.5 text-leaf text-sm mb-6">
            <span>⛓</span> Carbon data verified on Ethereum blockchain
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 leading-tight">
            Shop Smart.<br />
            <span className="text-leaf">Track Carbon.</span><br />
            Save the Planet.
          </h1>
          <p className="text-gray-400 text-lg mb-8 max-w-2xl mx-auto">
            Every product has a carbon footprint score. See the environmental impact before you buy.
            Your choices are recorded forever on the Ethereum blockchain.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link to="/products" className="btn-primary text-base px-8 py-3">
              Shop Now 🛍️
            </Link>
            <Link to="/leaderboard" className="btn-outline text-base px-8 py-3">
              View Leaderboard 🏆
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      {stats && (
        <section className="bg-[#0f1f11] border-y border-white/5 py-10">
          <div className="max-w-5xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { label: 'Total Orders',   value: stats.totalOrders,                      icon: '🛒' },
              { label: 'CO₂ Tracked',    value: formatCarbon(stats.totalCarbonGrams),   icon: '🌍' },
              { label: 'Users',          value: stats.userCount,                         icon: '👤' },
              { label: 'Blockchain',     value: 'Ethereum',                              icon: '⛓' },
            ].map(s => (
              <div key={s.label} className="card p-5">
                <div className="text-3xl mb-2">{s.icon}</div>
                <div className="text-xl font-bold text-leaf">{s.value}</div>
                <div className="text-xs text-gray-400 mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Featured eco-products */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-white">🌿 Most Eco-Friendly</h2>
            <p className="text-gray-400 text-sm mt-1">Products with lowest carbon footprint</p>
          </div>
          <Link to="/products" className="btn-outline text-sm">View All →</Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featured.map(p => <ProductCard key={p._id} product={p} />)}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-[#0f1f11] py-16 px-4">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-12">How It Works</h2>
          <div className="grid md:grid-cols-4 gap-6">
            {[
              { step: '01', icon: '🛍️', title: 'Browse Products',    desc: 'Each product shows its carbon footprint score calculated across manufacturing, shipping, and disposal.' },
              { step: '02', icon: '🛒', title: 'Add to Cart',         desc: 'See your total cart carbon impact in real-time before checkout.' },
              { step: '03', icon: '💳', title: 'Place Order',         desc: 'Complete your purchase with full carbon breakdown visible.' },
              { step: '04', icon: '⛓', title: 'Blockchain Record',   desc: 'Your order carbon data is permanently recorded on Ethereum for transparency and verification.' },
            ].map(s => (
              <div key={s.step} className="card p-5 relative overflow-hidden">
                <div className="absolute top-3 right-3 text-5xl font-black text-white/[0.03]">{s.step}</div>
                <div className="text-3xl mb-3">{s.icon}</div>
                <h3 className="font-semibold mb-2">{s.title}</h3>
                <p className="text-xs text-gray-400">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
