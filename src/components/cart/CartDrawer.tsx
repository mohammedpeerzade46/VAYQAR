"use client"

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Trash2, Plus, Minus, Send, ShoppingBag } from 'lucide-react'
import { useCartStore } from '@/lib/cart-store'
import { generateWhatsAppMessage, getWhatsAppLink } from '@/lib/whatsapp'
import { toast } from 'sonner'

export function CartDrawer() {
  const { 
    isOpen, 
    setIsOpen, 
    items, 
    removeItem, 
    updateQuantity, 
    updateNotes, 
    clearCart,
    deliveryType,
    setDeliveryType,
    orderNote,
    setOrderNote,
    getSubtotal,
    getDeliveryCharge,
    getTotalPrice
  } = useCartStore()

  const [checkoutMode, setCheckoutMode] = useState(false)
  const [customerName, setCustomerName] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [address, setAddress] = useState('')

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault()
    if (items.length === 0) return
    if (!customerName || !phoneNumber) {
      toast.error('Please enter your name and phone number')
      return
    }
    if (deliveryType === 'delivery' && !address) {
      toast.error('Please enter your delivery address')
      return
    }

    try {
      const orderDetails = {
        items,
        subtotal: getSubtotal(),
        deliveryCharge: getDeliveryCharge(),
        totalAmount: getTotalPrice(),
        deliveryType,
        address,
        customerName,
        phoneNumber,
        orderNote,
      }

      const message = generateWhatsAppMessage(orderDetails)
      const link = getWhatsAppLink(message)
      
      toast.success('Redirecting to WhatsApp...')
      clearCart()
      setCheckoutMode(false)
      setCustomerName('')
      setPhoneNumber('')
      setAddress('')
      setIsOpen(false)

      window.open(link, '_blank')
    } catch (error) {
      toast.error('Failed to generate order')
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden font-sans hidden md:block">
          {/* Backdrop */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="absolute inset-0 bg-black/60 backdrop-blur-md transition-opacity cursor-pointer" 
          />

          <div className="absolute inset-y-0 right-0 max-w-md w-full flex">
            {/* Drawer */}
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="w-full bg-background border-l border-border/40 text-foreground flex flex-col h-full shadow-2xl relative"
            >
              {/* Header */}
              <div className="p-6 border-b border-border/30 flex items-center justify-between shrink-0">
                <h2 className="text-lg font-bold tracking-[0.1em] uppercase font-heading text-foreground">
                  {checkoutMode ? 'Complete Order' : 'Your Order'}
                </h2>
                <button onClick={() => setIsOpen(false)} aria-label="Close cart" className="p-1 text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Cart Content */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {!checkoutMode ? (
                  items.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-muted-foreground py-12">
                      <ShoppingBag className="h-12 w-12 mb-4 stroke-[1.5] text-ring/50" />
                      <p className="text-xs font-semibold uppercase tracking-widest">Your cart is empty</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {items.map((item) => (
                        <div key={item.id} className="bg-card border border-border/40 rounded-none p-4 space-y-3 relative shadow-sm">
                          <div className="flex justify-between items-start gap-4">
                            <div>
                              <h4 className="font-semibold text-foreground tracking-wide font-heading text-sm">{item.name}</h4>
                              <p className="text-ring text-xs font-bold mt-0.5">${item.price.toFixed(0)}</p>
                            </div>
                            <button 
                              onClick={() => removeItem(item.id)}
                              className="text-muted-foreground hover:text-destructive transition-colors p-1 cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          <div className="pt-1 border-t border-border/20">
                            <input
                              type="text"
                              value={item.notes}
                              onChange={(e) => updateNotes(item.id, e.target.value)}
                              placeholder="Special request (e.g. No onions)"
                              className="w-full bg-transparent text-[10px] uppercase tracking-wider text-muted-foreground placeholder:text-muted-foreground/50 border-none outline-none focus:ring-0 p-0 h-6"
                            />
                          </div>

                          <div className="flex justify-between items-center pt-2">
                            <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Quantity</span>
                            <div className="flex items-center border border-border/60 rounded bg-muted overflow-hidden">
                              <button 
                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                className="px-2 py-1 text-muted-foreground hover:bg-background hover:text-foreground cursor-pointer"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="px-3 py-1 text-xs font-semibold">{item.quantity}</span>
                              <button 
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                className="px-2 py-1 text-muted-foreground hover:bg-background hover:text-foreground cursor-pointer"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )
                ) : (
                  <form id="desktop-checkout-form" onSubmit={handleCheckout} className="space-y-5">
                    {/* Delivery Toggle */}
                    <div className="flex p-1 bg-muted rounded-none border border-border/40">
                      <button
                        type="button"
                        onClick={() => setDeliveryType('delivery')}
                        className={`flex-1 py-2 text-xs uppercase tracking-wider font-semibold transition-colors ${
                          deliveryType === 'delivery' 
                            ? 'bg-background text-foreground shadow-sm' 
                            : 'text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        Delivery
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeliveryType('pickup')}
                        className={`flex-1 py-2 text-xs uppercase tracking-wider font-semibold transition-colors ${
                          deliveryType === 'pickup' 
                            ? 'bg-background text-foreground shadow-sm' 
                            : 'text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        Pickup
                      </button>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">Name *</label>
                      <input
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full bg-card border-b border-border/80 text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-ring px-0 py-2 transition-colors"
                        placeholder="Your full name"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">Phone *</label>
                      <input
                        required
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        className="w-full bg-card border-b border-border/80 text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-ring px-0 py-2 transition-colors"
                        placeholder="WhatsApp number"
                      />
                    </div>
                    
                    {deliveryType === 'delivery' && (
                      <div className="space-y-2">
                        <label className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">Address *</label>
                        <textarea
                          required
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          className="w-full h-20 bg-card border border-border/80 text-foreground p-2 text-sm focus:outline-none focus:border-ring resize-none transition-colors"
                          placeholder="Complete delivery address"
                        />
                      </div>
                    )}

                    <div className="space-y-2">
                      <label className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">Order Note (Optional)</label>
                      <textarea
                        value={orderNote}
                        onChange={(e) => setOrderNote(e.target.value)}
                        className="w-full h-16 bg-card border border-border/80 text-foreground p-2 text-sm focus:outline-none focus:border-ring resize-none transition-colors"
                        placeholder="Any general instructions..."
                      />
                    </div>

                    <button 
                      type="button" 
                      onClick={() => setCheckoutMode(false)}
                      className="w-full text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground py-2 border border-border/50 transition-colors"
                    >
                      Back to Cart
                    </button>
                  </form>
                )}
              </div>

              {/* Footer */}
              {items.length > 0 && (
                <div className="p-6 border-t border-border/30 bg-muted/30 shrink-0">
                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between text-muted-foreground text-sm">
                      <span>Subtotal</span>
                      <span>${getSubtotal().toFixed(0)}</span>
                    </div>
                    {getDeliveryCharge() > 0 && (
                      <div className="flex justify-between text-muted-foreground text-sm">
                        <span>Delivery (Beirut)</span>
                        <span>${getDeliveryCharge().toFixed(0)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-foreground text-base font-bold font-heading mt-2 pt-2 border-t border-border/40">
                      <span>Total</span>
                      <span>${getTotalPrice().toFixed(0)}</span>
                    </div>
                  </div>

                  {!checkoutMode ? (
                    <button 
                      onClick={() => setCheckoutMode(true)}
                      className="w-full bg-ring text-background hover:bg-ring/90 font-bold uppercase tracking-wider py-4 rounded-none text-xs transition-colors cursor-pointer"
                    >
                      Proceed to Checkout
                    </button>
                  ) : (
                    <button 
                      type="submit"
                      form="desktop-checkout-form"
                      className="w-full bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold uppercase tracking-wider py-4 rounded-none text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <Send className="h-4 w-4" /> Checkout via WhatsApp
                    </button>
                  )}
                </div>
              )}
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  )
}
