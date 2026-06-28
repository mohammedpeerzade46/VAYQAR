import { CartItem } from './cart-store'

interface OrderDetails {
  items: CartItem[]
  subtotal: number
  deliveryCharge: number
  totalAmount: number
  deliveryType: 'delivery' | 'pickup'
  address: string
  customerName: string
  phoneNumber: string
  orderNote: string
}

export function generateWhatsAppMessage(order: OrderDetails): string {
  let message = `Hello VAYQAR! 👋\nI want to place an order.\n\n`
  
  message += `## 🧾 *Order Details:*\n`
  order.items.forEach((item) => {
    message += `${item.quantity}x ${item.name} - $${(item.price * item.quantity).toFixed(0)}\n`
  })


  message += `\n🚚 *Delivery Charge:* $${order.deliveryCharge.toFixed(0)}\n\n`
  message += `💰 *Total Amount:* $${order.totalAmount.toFixed(0)}\n\n`

  if (order.deliveryType === 'delivery') {
    message += `🚚 *Delivery Details:*\n`
    message += `📍 Address:\n${order.address}\n\n`
  } else {
    message += `🛍️ *Pickup Details:*\n`
    message += `Will pick up from the restaurant.\n\n`
  }

  message += `👤 Name: ${order.customerName}\n`
  message += `📞 Phone: ${order.phoneNumber}\n\n`

  if (order.orderNote) {
    message += `📝 Note:\n${order.orderNote}\n\n`
  }

  message += `Thank you! 😊`

  return encodeURIComponent(message)
}

export function getWhatsAppLink(encodedMessage: string, restaurantPhone = '919945654587'): string {
  return `https://wa.me/${restaurantPhone}?text=${encodedMessage}`
}
