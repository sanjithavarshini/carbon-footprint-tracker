import { useEffect, useState } from 'react'
import api from '../../utils/api'
import { formatCarbon } from '../../utils/carbon'
import CarbonBadge from '../../components/CarbonBadge'
import toast from 'react-hot-toast'

const EMPTY_FORM = {
  name: '', description: '', price: '', category: 'electronics',
  brand: '', stock: '', image: '',
  carbonGramsPerUnit: '',
  carbonBreakdown: { manufacturing: '', shipping: '', packaging: '', disposal: '' },
  ecoBadges: '',
}

export default function AdminProducts() {
  const [products, setProducts] = useState([])
  const [loading,  setLoading]  = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing,  setEditing]  = useState(null)
  const [form,     setForm]     = useState(EMPTY_FORM)
  const [saving,   setSaving]   = useState(false)

  const fetchProducts = () => {
    setLoading(true)
    api.get('/products?limit=50').then(r => setProducts(r.data.products)).finally(() => setLoading(false))
  }

  useEffect(() => { fetchProducts() }, [])

  const openCreate = () => { setEditing(null); setForm(EMPTY_FORM); setShowForm(true) }
  const openEdit   = (p) => {
    setEditing(p._id)
    setForm({
      ...p,
      carbonBreakdown: p.carbonBreakdown || { manufacturing: '', shipping: '', packaging: '', disposal: '' },
      ecoBadges: (p.ecoBadges || []).join(', '),
    })
    setShowForm(true)
  }

  const handleChange = e => {
    const { name, value } = e.target
    if (name.startsWith('cb_')) {
      const key = name.replace('cb_', '')
      setForm(f => ({ ...f, carbonBreakdown: { ...f.carbonBreakdown, [key]: value } }))
    } else {
      setForm(f => ({ ...f, [name]: value }))
    }
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const payload = {
        ...form,
        price:              Number(form.price),
        stock:              Number(form.stock),
        carbonGramsPerUnit: Number(form.carbonGramsPerUnit),
        carbonBreakdown: {
          manufacturing: Number(form.carbonBreakdown.manufacturing) || 0,
          shipping:      Number(form.carbonBreakdown.shipping)      || 0,
          packaging:     Number(form.carbonBreakdown.packaging)     || 0,
          disposal:      Number(form.carbonBreakdown.disposal)      || 0,
        },
        ecoBadges: form.ecoBadges ? form.ecoBadges.split(',').map(s => s.trim()).filter(Boolean) : [],
      }
      if (editing) {
        await api.put(`/products/${editing}`, payload)
        toast.success('Product updated')
      } else {
        await api.post('/products', payload)
        toast.success('Product created')
      }
      setShowForm(false)
      fetchProducts()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id, name) => {
    if (!confirm(`Deactivate "${name}"?`)) return
    await api.delete(`/products/${id}`)
    toast.success('Product deactivated')
    fetchProducts()
  }

  const CATEGORIES = ['electronics','clothing','food','furniture','books','sports','beauty','other']

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Admin — Products</h1>
        <button onClick={openCreate} className="btn-primary">+ Add Product</button>
      </div>

      {loading ? (
        <div className="text-center py-20 text-gray-400">Loading...</div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="border-b border-white/5">
              <tr className="text-left text-gray-400">
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Carbon</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p._id} className="border-b border-white/5 hover:bg-white/[0.02]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {p.image && <img src={p.image} alt="" className="w-8 h-8 rounded object-cover" />}
                      <span className="font-medium truncate max-w-[160px]">{p.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 capitalize text-gray-400">{p.category}</td>
                  <td className="px-4 py-3 text-leaf">₹{p.price}</td>
                  <td className="px-4 py-3"><CarbonBadge grams={p.carbonGramsPerUnit} /></td>
                  <td className="px-4 py-3">{p.stock}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(p)} className="text-xs btn-outline py-1 px-2">Edit</button>
                      <button onClick={() => handleDelete(p._id, p.name)} className="text-xs text-red-400 hover:text-red-300 border border-red-400/30 px-2 py-1 rounded-lg transition">Del</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-[#111f13] border border-white/10 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b border-white/5">
              <h2 className="font-bold text-lg">{editing ? 'Edit Product' : 'Add Product'}</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-white text-xl">✕</button>
            </div>
            <div className="p-5 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="text-xs text-gray-400 mb-1 block">Product Name *</label>
                  <input name="name" value={form.name} onChange={handleChange} className="input" placeholder="Product name" />
                </div>
                <div className="col-span-2">
                  <label className="text-xs text-gray-400 mb-1 block">Description *</label>
                  <textarea name="description" value={form.description} onChange={handleChange} className="input h-20 resize-none" placeholder="Description" />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Price (₹) *</label>
                  <input name="price" type="number" value={form.price} onChange={handleChange} className="input" placeholder="0" />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Stock *</label>
                  <input name="stock" type="number" value={form.stock} onChange={handleChange} className="input" placeholder="0" />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Category *</label>
                  <select name="category" value={form.category} onChange={handleChange} className="input">
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Brand</label>
                  <input name="brand" value={form.brand} onChange={handleChange} className="input" placeholder="Brand" />
                </div>
                <div className="col-span-2">
                  <label className="text-xs text-gray-400 mb-1 block">Image URL</label>
                  <input name="image" value={form.image} onChange={handleChange} className="input" placeholder="https://..." />
                </div>
              </div>

              <div className="pt-2 border-t border-white/5">
                <label className="text-xs text-gray-400 mb-2 block font-medium">🌍 Carbon Data</label>
                <div className="grid grid-cols-2 gap-3">
                  <div className="col-span-2">
                    <label className="text-xs text-gray-400 mb-1 block">Total CO₂ (grams) *</label>
                    <input name="carbonGramsPerUnit" type="number" value={form.carbonGramsPerUnit} onChange={handleChange} className="input" placeholder="e.g. 3200" />
                  </div>
                  {['manufacturing','shipping','packaging','disposal'].map(k => (
                    <div key={k}>
                      <label className="text-xs text-gray-400 mb-1 block capitalize">{k} (g)</label>
                      <input name={`cb_${k}`} type="number" value={form.carbonBreakdown[k]} onChange={handleChange} className="input" placeholder="0" />
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs text-gray-400 mb-1 block">Eco Badges (comma-separated)</label>
                <input name="ecoBadges" value={form.ecoBadges} onChange={handleChange} className="input" placeholder="organic, recycled, carbon-neutral" />
              </div>

              <div className="flex gap-3 pt-2">
                <button onClick={handleSave} disabled={saving} className="btn-primary flex-1">
                  {saving ? 'Saving...' : editing ? 'Update Product' : 'Create Product'}
                </button>
                <button onClick={() => setShowForm(false)} className="btn-outline flex-1">Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
