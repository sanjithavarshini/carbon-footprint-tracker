import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="border-t border-white/5 bg-[#0a150b] mt-16">
      <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <div className="flex items-center gap-2 font-bold text-lg mb-3">
            <span className="text-2xl">🌿</span>
            <span className="text-leaf">Green</span>Cart
          </div>
          <p className="text-gray-400 text-sm">
            Every purchase tracked. Every gram of CO₂ recorded on the blockchain.
            Shop consciously.
          </p>
        </div>
        <div>
          <h4 className="font-semibold mb-3 text-gray-200">Quick Links</h4>
          <ul className="space-y-2 text-sm text-gray-400">
            <li><Link to="/products"    className="hover:text-leaf">Products</Link></li>
            <li><Link to="/leaderboard" className="hover:text-leaf">Leaderboard</Link></li>
            <li><Link to="/dashboard"   className="hover:text-leaf">Dashboard</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3 text-gray-200">Built by</h4>
          <p className="text-sm text-gray-400">
            Sanjithavarshini M K<br />
            Computer Science & Business Systems<br />
            RMD Engineering College
          </p>
        </div>
      </div>
      <div className="border-t border-white/5 text-center py-4 text-xs text-gray-600">
        © {new Date().getFullYear()} GreenCart. Carbon data verified on Ethereum.
      </div>
    </footer>
  )
}
