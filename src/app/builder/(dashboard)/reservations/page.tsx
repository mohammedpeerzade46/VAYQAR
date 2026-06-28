"use client"

import { useEffect, useState } from 'react'
import { motion, type Variants } from 'framer-motion'
import { supabase } from '@/lib/supabase'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Check, X, Eye, Loader2, RefreshCw, CalendarClock, ShoppingBag } from 'lucide-react'
import { toast } from 'sonner'
import { format } from 'date-fns'

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
}

const fadeUpDelayed: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { delay: 0.1, duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
}

interface Order {
  id: string
  customer_name: string
  phone_number: string
  subtotal: number
  special_notes: string | null
  order_status: 'pending_confirmation' | 'confirmed' | 'preparing' | 'completed' | 'cancelled'
  whatsapp_redirected_at: string | null
  created_at: string
}

interface OrderItem {
  id: string
  menu_item_id: string
  quantity: number
  item_price: number
  item_notes: string | null
  menu_items: {
    name: string
  }
}

interface Reservation {
  id: string
  customer_name: string
  phone_number: string
  guest_count: number
  reservation_date: string
  reservation_time: string
  special_message: string | null
  reservation_status: 'pending' | 'approved' | 'rejected' | 'completed'
  created_at: string
}

export default function BuilderReservationsPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [loading, setLoading] = useState(true)

  // Details dialog
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [orderItems, setOrderItems] = useState<OrderItem[]>([])
  const [loadingItems, setLoadingItems] = useState(false)

  const fetchData = async () => {
    try {
      setLoading(true)
      const { data: oData, error: oError } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false })

      const { data: rData, error: rError } = await supabase
        .from('reservations')
        .select('*')
        .order('reservation_date', { ascending: false })
        .order('reservation_time', { ascending: false })

      if (oError || rError) throw new Error('Failed to load reservations and orders')

      setOrders(oData || [])
      setReservations(rData || [])
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  // Order Details
  const handleViewOrderDetails = async (order: Order) => {
    setSelectedOrder(order)
    setLoadingItems(true)
    try {
      const { data, error } = await supabase
        .from('order_items')
        .select('*, menu_items(name)')
        .eq('order_id', order.id)

      if (error) throw error
      setOrderItems(data as any || [])
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setLoadingItems(false)
    }
  }

  // Update Order Status
  const handleUpdateOrderStatus = async (orderId: string, status: Order['order_status']) => {
    try {
      const { error } = await (supabase as any)
        .from('orders')
        .update({ order_status: status })
        .eq('id', orderId)

      if (error) throw error
      toast.success(`Order status updated to ${status.replace('_', ' ')}`)
      fetchData()
      if (selectedOrder?.id === orderId) {
        setSelectedOrder(prev => prev ? { ...prev, order_status: status } : null)
      }
    } catch (err: any) {
      toast.error(err.message)
    }
  }

  // Update Reservation Status
  const handleUpdateReservationStatus = async (resId: string, status: Reservation['reservation_status']) => {
    try {
      const { error } = await (supabase as any)
        .from('reservations')
        .update({ reservation_status: status })
        .eq('id', resId)

      if (error) throw error
      toast.success(`Reservation request ${status}`)
      fetchData()
    } catch (err: any) {
      toast.error(err.message)
    }
  }

  if (loading && orders.length === 0 && reservations.length === 0) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-neutral-400" />
      </div>
    )
  }

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <motion.div
        className="flex justify-between items-center"
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        custom={0}
      >
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Reservations & Orders</h1>
          <p className="text-neutral-400 mt-1">Accept reservations and confirm WhatsApp order checkouts.</p>
        </div>
        <Button
          onClick={fetchData}
          variant="outline"
          className="border-neutral-700 text-neutral-300 hover:bg-neutral-800 hover:text-white transition-colors"
        >
          <RefreshCw className="h-4 w-4 mr-2" /> Refresh
        </Button>
      </motion.div>

      <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={1}>
      <Tabs defaultValue="reservations" className="space-y-6">
        <TabsList className="bg-neutral-900/60 backdrop-blur-md border border-neutral-800 text-neutral-400">
          <TabsTrigger value="reservations" className="data-[state=active]:bg-neutral-800 data-[state=active]:text-white gap-2">
            <CalendarClock className="h-4 w-4" /> Reservations
          </TabsTrigger>
          <TabsTrigger value="orders" className="data-[state=active]:bg-neutral-800 data-[state=active]:text-white gap-2">
            <ShoppingBag className="h-4 w-4" /> Orders
          </TabsTrigger>
        </TabsList>

        {/* Reservations Tab */}
        <TabsContent value="reservations" className="outline-none">
          <Card className="bg-neutral-900/60 backdrop-blur-md border border-neutral-800/60 text-white shadow-xl">
            <CardHeader className="border-b border-neutral-800/60 pb-4">
              <CardTitle className="text-lg font-semibold">Table Reservations</CardTitle>
              <CardDescription className="text-neutral-400">Manage fine-dining reservation slots.</CardDescription>
            </CardHeader>
            <CardContent>
              {reservations.length === 0 ? (
                <p className="text-center text-neutral-500 py-8">No reservation requests yet.</p>
              ) : (
                <Table>
                  <TableHeader className="border-neutral-800">
                    <TableRow className="border-neutral-800 hover:bg-neutral-900/50">
                      <TableHead className="text-neutral-400">Customer</TableHead>
                      <TableHead className="text-neutral-400">Guests</TableHead>
                      <TableHead className="text-neutral-400">Date/Time</TableHead>
                      <TableHead className="text-neutral-400">Message</TableHead>
                      <TableHead className="text-neutral-400">Status</TableHead>
                      <TableHead className="text-right text-neutral-400">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {reservations.map((res) => (
                      <TableRow key={res.id} className="border-neutral-800 hover:bg-neutral-800/30">
                        <TableCell className="font-medium">
                          <div>{res.customer_name}</div>
                          <div className="text-xs text-neutral-500">{res.phone_number}</div>
                        </TableCell>
                        <TableCell>{res.guest_count}</TableCell>
                        <TableCell>
                          <div>{format(new Date(res.reservation_date), 'MMM dd, yyyy')}</div>
                          <div className="text-xs text-neutral-500">{res.reservation_time}</div>
                        </TableCell>
                        <TableCell className="max-w-xs truncate text-neutral-400 text-sm">
                          {res.special_message || '-'}
                        </TableCell>
                        <TableCell>
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                            res.reservation_status === 'approved' ? 'bg-emerald-500/10 text-emerald-400' :
                            res.reservation_status === 'pending' ? 'bg-amber-500/10 text-amber-400' :
                            res.reservation_status === 'completed' ? 'bg-blue-500/10 text-blue-400' :
                            'bg-red-500/10 text-red-400'
                          }`}>
                            {res.reservation_status}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          {res.reservation_status === 'pending' && (
                            <div className="flex justify-end gap-2">
                              <Button 
                                size="sm" 
                                variant="outline" 
                                className="border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10"
                                onClick={() => handleUpdateReservationStatus(res.id, 'approved')}
                              >
                                <Check className="h-4 w-4 mr-1" /> Approve
                              </Button>
                              <Button 
                                size="sm" 
                                variant="outline" 
                                className="border-red-500/30 text-red-400 hover:bg-red-500/10"
                                onClick={() => handleUpdateReservationStatus(res.id, 'rejected')}
                              >
                                <X className="h-4 w-4 mr-1" /> Reject
                              </Button>
                            </div>
                          )}
                          {res.reservation_status === 'approved' && (
                            <Button 
                              size="sm" 
                              variant="outline" 
                              className="border-blue-500/30 text-blue-400 hover:bg-blue-500/10"
                              onClick={() => handleUpdateReservationStatus(res.id, 'completed')}
                            >
                              <Check className="h-4 w-4 mr-1" /> Complete
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Orders Tab */}
        <TabsContent value="orders" className="outline-none">
          <Card className="bg-neutral-900/60 backdrop-blur-md border border-neutral-800/60 text-white shadow-xl">
            <CardHeader className="border-b border-neutral-800/60 pb-4">
              <CardTitle className="text-lg font-semibold">Customer Orders</CardTitle>
              <CardDescription className="text-neutral-400">Process checkout and delivery status.</CardDescription>
            </CardHeader>
            <CardContent>
              {orders.length === 0 ? (
                <p className="text-center text-neutral-500 py-8">No orders yet.</p>
              ) : (
                <Table>
                  <TableHeader className="border-neutral-800">
                    <TableRow className="border-neutral-800 hover:bg-neutral-900/50">
                      <TableHead className="text-neutral-400">Order ID</TableHead>
                      <TableHead className="text-neutral-400">Customer</TableHead>
                      <TableHead className="text-neutral-400">Subtotal</TableHead>
                      <TableHead className="text-neutral-400">Status</TableHead>
                      <TableHead className="text-neutral-400">Placed At</TableHead>
                      <TableHead className="text-right text-neutral-400">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orders.map((order) => (
                      <TableRow key={order.id} className="border-neutral-800 hover:bg-neutral-800/30">
                        <TableCell className="font-mono text-xs">{order.id.slice(0, 8)}</TableCell>
                        <TableCell className="font-medium">
                          <div>{order.customer_name}</div>
                          <div className="text-xs text-neutral-500">{order.phone_number}</div>
                        </TableCell>
                        <TableCell className="font-semibold">Rs. {order.subtotal.toFixed(2)}</TableCell>
                        <TableCell>
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                            order.order_status === 'completed' ? 'bg-emerald-500/10 text-emerald-400' :
                            order.order_status === 'pending_confirmation' ? 'bg-amber-500/10 text-amber-400' :
                            order.order_status === 'cancelled' ? 'bg-red-500/10 text-red-400' :
                            'bg-blue-500/10 text-blue-400'
                          }`}>
                            {order.order_status.replace('_', ' ')}
                          </span>
                        </TableCell>
                        <TableCell className="text-sm text-neutral-400">
                          {format(new Date(order.created_at), 'MMM dd, hh:mm a')}
                        </TableCell>
                        <TableCell className="text-right">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button 
                                size="sm" 
                                variant="outline" 
                                className="border-neutral-800 text-neutral-300 hover:bg-neutral-800 hover:text-white"
                                onClick={() => handleViewOrderDetails(order)}
                              >
                                <Eye className="h-4 w-4 mr-1" /> View
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="bg-neutral-900 border border-neutral-800 text-white">
                              <DialogHeader>
                                <DialogTitle>Order Details</DialogTitle>
                                <DialogDescription className="text-neutral-400">
                                  ID: {selectedOrder?.id}
                                </DialogDescription>
                              </DialogHeader>
                              
                              {loadingItems ? (
                                <div className="flex justify-center p-4">
                                  <Loader2 className="h-6 w-6 animate-spin" />
                                </div>
                              ) : (
                                <div className="space-y-4">
                                  <div>
                                    <h4 className="font-semibold text-sm text-neutral-400">Customer Details</h4>
                                    <p className="font-medium">{selectedOrder?.customer_name}</p>
                                    <p className="text-sm text-neutral-500">{selectedOrder?.phone_number}</p>
                                    {selectedOrder?.special_notes && (
                                      <p className="text-sm text-amber-400 bg-amber-400/10 p-2 rounded mt-2">
                                        Notes: {selectedOrder.special_notes}
                                      </p>
                                    )}
                                  </div>

                                  <div className="border-t border-neutral-800 pt-3">
                                    <h4 className="font-semibold text-sm text-neutral-400 mb-2">Cart Items</h4>
                                    <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                                      {orderItems.map((item) => (
                                        <div key={item.id} className="flex justify-between items-center text-sm border-b border-neutral-800/50 pb-2">
                                          <div>
                                            <p className="font-medium text-white">{item.menu_items?.name}</p>
                                            <p className="text-xs text-neutral-500">Qty: {item.quantity} x Rs. {item.item_price.toFixed(2)}</p>
                                            {item.item_notes && (
                                              <p className="text-xs text-amber-500/80">Note: {item.item_notes}</p>
                                            )}
                                          </div>
                                          <p className="font-semibold">Rs. {(item.quantity * item.item_price).toFixed(2)}</p>
                                        </div>
                                      ))}
                                    </div>
                                    <div className="flex justify-between items-center pt-3 border-t border-neutral-800 font-semibold">
                                      <p>Total</p>
                                      <p className="text-lg">Rs. {selectedOrder?.subtotal.toFixed(2)}</p>
                                    </div>
                                  </div>

                                  <div className="border-t border-neutral-800 pt-3 space-y-2">
                                    <h4 className="font-semibold text-sm text-neutral-400 mb-2">Change Status</h4>
                                    <div className="grid grid-cols-2 gap-2">
                                      <Button 
                                        size="sm" 
                                        variant="outline" 
                                        className="border-neutral-700 hover:bg-neutral-800"
                                        onClick={() => selectedOrder && handleUpdateOrderStatus(selectedOrder.id, 'confirmed')}
                                      >
                                        Confirm Order
                                      </Button>
                                      <Button 
                                        size="sm" 
                                        variant="outline" 
                                        className="border-neutral-700 hover:bg-neutral-800"
                                        onClick={() => selectedOrder && handleUpdateOrderStatus(selectedOrder.id, 'preparing')}
                                      >
                                        Start Preparing
                                      </Button>
                                      <Button 
                                        size="sm" 
                                        variant="outline" 
                                        className="border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10"
                                        onClick={() => selectedOrder && handleUpdateOrderStatus(selectedOrder.id, 'completed')}
                                      >
                                        Complete Delivery
                                      </Button>
                                      <Button 
                                        size="sm" 
                                        variant="outline" 
                                        className="border-red-500/30 text-red-400 hover:bg-red-500/10"
                                        onClick={() => selectedOrder && handleUpdateOrderStatus(selectedOrder.id, 'cancelled')}
                                      >
                                        Cancel Order
                                      </Button>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </DialogContent>
                          </Dialog>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      </motion.div>
    </div>
  )
}
