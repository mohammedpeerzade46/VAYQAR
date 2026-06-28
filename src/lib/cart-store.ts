import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface CartItem {
  id: string
  name: string
  price: number
  quantity: number
  image_url: string | null
  notes: string
}

interface CartStore {
  items: CartItem[]
  isOpen: boolean
  deliveryType: 'delivery' | 'pickup'
  orderNote: string
  addItem: (item: Omit<CartItem, 'quantity' | 'notes'> & { notes?: string }) => void
  removeItem: (id: string) => void
  updateQuantity: (id: string, quantity: number) => void
  updateNotes: (id: string, notes: string) => void
  clearCart: () => void
  setIsOpen: (isOpen: boolean) => void
  setDeliveryType: (type: 'delivery' | 'pickup') => void
  setOrderNote: (note: string) => void
  getSubtotal: () => number
  getDeliveryCharge: () => number
  getTotalPrice: () => number
  getTotalItems: () => number
}

if (typeof window !== 'undefined') {
  if (!sessionStorage.getItem('vayqar_session_active')) {
    localStorage.removeItem('vayqar-cart-storage')
    sessionStorage.setItem('vayqar_session_active', 'true')
  }
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      deliveryType: 'delivery',
      orderNote: '',
      addItem: (newItem) => {
        const currentItems = get().items
        const existingItem = currentItems.find((item) => item.id === newItem.id)

        if (existingItem) {
          set({
            items: currentItems.map((item) =>
              item.id === newItem.id
                ? { ...item, quantity: item.quantity + 1, notes: newItem.notes || item.notes }
                : item
            ),
          })
        } else {
          set({
            items: [...currentItems, { ...newItem, quantity: 1, notes: newItem.notes || '' }],
          })
        }
      },
      removeItem: (id) => {
        set({
          items: get().items.filter((item) => item.id !== id),
        })
      },
      updateQuantity: (id, quantity) => {
        if (quantity <= 0) {
          get().removeItem(id)
          return
        }
        set({
          items: get().items.map((item) =>
            item.id === id ? { ...item, quantity } : item
          ),
        })
      },
      updateNotes: (id, notes) => {
        set({
          items: get().items.map((item) =>
            item.id === id ? { ...item, notes } : item
          ),
        })
      },
      clearCart: () => set({ items: [], orderNote: '' }),
      setIsOpen: (isOpen) => set({ isOpen }),
      setDeliveryType: (type) => set({ deliveryType: type }),
      setOrderNote: (note) => set({ orderNote: note }),
      getSubtotal: () => {
        return get().items.reduce((total, item) => total + item.price * item.quantity, 0)
      },
      getDeliveryCharge: () => {
        return get().deliveryType === 'delivery' && get().items.length > 0 ? 50 : 0
      },
      getTotalPrice: () => {
        return get().getSubtotal() + get().getDeliveryCharge()
      },
      getTotalItems: () => {
        return get().items.reduce((total, item) => total + item.quantity, 0)
      },
    }),
    {
      name: 'vayqar-cart-storage',
      partialize: (state) => ({ 
        items: state.items, 
        deliveryType: state.deliveryType,
        orderNote: state.orderNote
      }), // Don't persist isOpen
    }
  )
)
