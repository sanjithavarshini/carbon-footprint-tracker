import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

export default function Navbar() {
  const { user, logout }  = useAuth()
  const { totalItems }    = useCart()
  const navigate          = useNavigate()

  const handleLogout = () => { logout(); navigate('/') }

  return (
    <nav className="sticky top-0 z-50 bg-[#0a150b]/90 backdrop-blur border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 font-bold text-lg text-white">
          <span className="text-2xl">🌿</span>
          <span className="text-leaf">Green</span>Cart
        </Link>

        {/* Nav links */}
        <div className="hidden md:flex items-center gap-6 text-sm text-gray-300">
          <Link to="/products"    className="hover:text-leaf transition">Products</Link>
          <Link to="/leaderboard" className="hover:text-leaf transition">🏆 Leaderboard</Link>
          {user && <Link to="/dashboard" className="hover:text-leaf transition">Dashboard</Link>}
          {user?.role === 'admin' && (
            <div className="flex gap-4">
              <Link to="/admin/products" className="hover:text-leaf transition">Admin Products</Link>
              <Link to="/admin/orders"   className="hover:text-leaf transition">Admin Orders</Link>
            </div>
          )}
        </div>

        {/* Right */}
        <div className="flex items-center gap-3">
          <Link to="/cart" className="relative p-2 hover:bg-white/5 rounded-xl transition">
            <span className="text-xl">🛒</span>
            {totalItems > 0 && (
              <span className="absolute -top-1 -right-1 bg-leaf text-black text-[10px] font-bold
                               w-4 h-4 rounded-full flex items-center justify-center">
                {totalItems}
              </span>
            )}
          </Link>

          {user ? (
            <div className="flex items-center gap-2">
              <Link to="/orders" className="text-sm text-gray-300 hover:text-leaf transition hidden md:block">
                Orders
              </Link>
              <button
                onClick={handleLogout}
                className="text-sm btn-outline py-1.5 px-3"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="flex gap-2">
              <Link to="/login"    className="btn-outline py-1.5 px-3 text-sm">Login</Link>
              <Link to="/register" className="btn-primary py-1.5 px-3 text-sm">Sign Up</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}
