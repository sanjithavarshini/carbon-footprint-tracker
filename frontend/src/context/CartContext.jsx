import { createContext, useContext, useReducer, useEffect } from 'react'

const CartContext = createContext(null)

const initial = JSON.parse(localStorage.getItem('cart') || '[]')

function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD': {
      const exists = state.find(i => i._id === action.item._id)
      if (exists) {
        return state.map(i =>
          i._id === action.item._id ? { ...i, qty: i.qty + 1 } : i
        )
      }
      return [...state, { ...action.item, qty: 1 }]
    }
    case 'REMOVE':
      return state.filter(i => i._id !== action.id)
    case 'UPDATE_QTY':
      return state.map(i =>
        i._id === action.id ? { ...i, qty: Math.max(1, action.qty) } : i
      )
    case 'CLEAR':
      return []
    default:
      return state
  }
}

export function CartProvider({ children }) {
  const [cart, dispatch] = useReducer(cartReducer, initial)

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart))
  }, [cart])

  const totalItems   = cart.reduce((s, i) => s + i.qty, 0)
  const totalPrice   = cart.reduce((s, i) => s + i.price * i.qty, 0)
  const totalCarbon  = cart.reduce((s, i) => s + i.carbonGramsPerUnit * i.qty, 0)

  const addToCart    = (item) => dispatch({ type: 'ADD', item })
  const removeItem   = (id)   => dispatch({ type: 'REMOVE', id })
  const updateQty    = (id, qty) => dispatch({ type: 'UPDATE_QTY', id, qty })
  const clearCart    = ()     => dispatch({ type: 'CLEAR' })

  return (
    <CartContext.Provider value={{
      cart, totalItems, totalPrice, totalCarbon,
      addToCart, removeItem, updateQty, clearCart,
    }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => useContext(CartContext)
