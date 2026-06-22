import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

export default function Register() {
  const { register, loading } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async e => {
    e.preventDefault()
    if (form.password !== form.confirm)
      return toast.error('Passwords do not match')
    if (form.password.length < 6)
      return toast.error('Password must be at least 6 characters')

    const result = await register(form.name, form.email, form.password)
    if (result.success) {
      toast.success('Account created! Welcome 🌿')
      navigate('/')
    } else {
      toast.error(result.message)
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🌱</div>
          <h1 className="text-2xl font-bold">Create account</h1>
          <p className="text-gray-400 text-sm mt-1">Join GreenCart and shop consciously</p>
        </div>

        <form onSubmit={handleSubmit} className="card p-7 space-y-4">
          <div>
            <label className="text-sm text-gray-400 mb-1 block">Full Name</label>
            <input name="name" value={form.name} onChange={handleChange}
              placeholder="Your name" className="input" required />
          </div>
          <div>
            <label className="text-sm text-gray-400 mb-1 block">Email</label>
            <input name="email" type="email" value={form.email} onChange={handleChange}
              placeholder="you@email.com" className="input" required />
          </div>
          <div>
            <label className="text-sm text-gray-400 mb-1 block">Password</label>
            <input name="password" type="password" value={form.password} onChange={handleChange}
              placeholder="Min 6 characters" className="input" required />
          </div>
          <div>
            <label className="text-sm text-gray-400 mb-1 block">Confirm Password</label>
            <input name="confirm" type="password" value={form.confirm} onChange={handleChange}
              placeholder="Repeat password" className="input" required />
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-base mt-2">
            {loading ? 'Creating account...' : 'Create Account'}
          </button>

          <p className="text-center text-sm text-gray-400">
            Already have an account?{' '}
            <Link to="/login" className="text-leaf hover:underline">Sign in</Link>
          </p>
        </form>
      </div>
    </div>
  )
}
