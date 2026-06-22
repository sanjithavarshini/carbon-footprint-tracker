import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Navbar       from './components/Navbar'
import Footer       from './components/Footer'
import Home         from './pages/Home'
import Products     from './pages/Products'
import ProductDetail from './pages/ProductDetail'
import Cart         from './pages/Cart'
import Checkout     from './pages/Checkout'
import Orders       from './pages/Orders'
import OrderDetail  from './pages/OrderDetail'
import Dashboard    from './pages/Dashboard'
import Login        from './pages/Login'
import Register     from './pages/Register'
import Leaderboard  from './pages/Leaderboard'
import AdminProducts from './pages/admin/AdminProducts'
import AdminOrders  from './pages/admin/AdminOrders'

function PrivateRoute({ children }) {
  const { user } = useAuth()
  return user ? children : <Navigate to="/login" replace />
}

function AdminRoute({ children }) {
  const { user } = useAuth()
  return user?.role === 'admin' ? children : <Navigate to="/" replace />
}

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/"            element={<Home />} />
          <Route path="/products"    element={<Products />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/cart"        element={<Cart />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="/login"       element={<Login />} />
          <Route path="/register"    element={<Register />} />

          <Route path="/checkout" element={<PrivateRoute><Checkout /></PrivateRoute>} />
          <Route path="/orders"   element={<PrivateRoute><Orders /></PrivateRoute>} />
          <Route path="/orders/:id" element={<PrivateRoute><OrderDetail /></PrivateRoute>} />
          <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />

          <Route path="/admin/products" element={<AdminRoute><AdminProducts /></AdminRoute>} />
          <Route path="/admin/orders"   element={<AdminRoute><AdminOrders /></AdminRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}
