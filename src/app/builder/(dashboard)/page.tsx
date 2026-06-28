"use client"

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { DollarSign, Calendar, ShoppingBag, Utensils, Loader2 } from 'lucide-react'
import { format } from 'date-fns'
import { motion, type Variants } from 'framer-motion'

interface Stats {
  totalSales: number
  activeReservations: number
  totalOrders: number
  totalMenuItems: number
}

interface Order {
  id: string
  customer_name: string
  phone_number: string
  subtotal: number
  order_status: string
  created_at: string
}

interface Reservation {
  id: string
  customer_name: string
  phone_number: string
  guest_count: number
  reservation_date: string
  reservation_time: string
  reservation_status: string
}

export default function BuilderDashboardPage() {
  const [stats, setStats] = useState<Stats>({
    totalSales: 0,
    activeReservations: 0,
    totalOrders: 0,
    totalMenuItems: 0
  })
  const [recentOrders, setRecentOrders] = useState<Order[]>([])
  const [recentReservations, setRecentReservations] = useState<Reservation[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true)
        
        // Fetch stats
        const { data: ordersData, error: ordersError } = await (supabase as any)
          .from('orders')
          .select('subtotal, order_status')

        const { count: pendingReservationsCount, error: resError } = await (supabase as any)
          .from('reservations')
          .select('*', { count: 'exact', head: true })
          .eq('reservation_status', 'pending')

        const { count: menuItemsCount, error: menuError } = await (supabase as any)
          .from('menu_items')
          .select('*', { count: 'exact', head: true })

        if (ordersError || resError || menuError) {
          console.error({ ordersError, resError, menuError });
          throw new Error('Failed to fetch stats')
        }

        const totalOrders = ordersData?.length || 0
        const totalSales = (ordersData as any[])
          ?.filter(o => o.order_status !== 'cancelled')
          .reduce((sum, o) => sum + (o.subtotal || 0), 0) || 0

        // Fetch recent orders
        const { data: recentOrdersData } = await (supabase as any)
          .from('orders')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(5)

        // Fetch recent reservations
        const { data: recentReservationsData } = await (supabase as any)
          .from('reservations')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(5)

        setStats({
          totalSales,
          activeReservations: pendingReservationsCount || 0,
          totalOrders,
          totalMenuItems: menuItemsCount || 0
        })

        setRecentOrders(recentOrdersData || [])
        setRecentReservations(recentReservationsData || [])
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  if (loading) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-neutral-500" />
      </div>
    )
  }

  const container: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  }

  const item: Variants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } }
  }

  return (
    <motion.div 
      className="p-8 max-w-7xl mx-auto space-y-8"
      variants={container}
      initial="hidden"
      animate="show"
    >
      <motion.div variants={item}>
        <h1 className="text-3xl font-bold tracking-tight text-white">Overview</h1>
        <p className="text-neutral-400 mt-1">VAYQAR restaurant performance and analytics.</p>
      </motion.div>

      {/* Stats Grid */}
      <motion.div variants={item} className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-neutral-900/60 backdrop-blur-md border-neutral-800 text-white shadow-xl">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-neutral-400">Total Revenue</CardTitle>
            <div className="p-2 bg-emerald-500/10 rounded-full">
              <DollarSign className="h-4 w-4 text-emerald-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Rs. {stats.totalSales.toFixed(2)}</div>
            <p className="text-xs text-neutral-500 mt-1">Excludes cancelled orders</p>
          </CardContent>
        </Card>

        <Card className="bg-neutral-900/60 backdrop-blur-md border-neutral-800 text-white shadow-xl">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-neutral-400">Pending Reservations</CardTitle>
            <div className="p-2 bg-amber-500/10 rounded-full">
              <Calendar className="h-4 w-4 text-amber-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeReservations}</div>
            <p className="text-xs text-neutral-500 mt-1">Awaiting confirmation</p>
          </CardContent>
        </Card>

        <Card className="bg-neutral-900/60 backdrop-blur-md border-neutral-800 text-white shadow-xl">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-neutral-400">Total Orders</CardTitle>
            <div className="p-2 bg-blue-500/10 rounded-full">
              <ShoppingBag className="h-4 w-4 text-blue-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalOrders}</div>
            <p className="text-xs text-neutral-500 mt-1">All-time checkout count</p>
          </CardContent>
        </Card>

        <Card className="bg-neutral-900/60 backdrop-blur-md border-neutral-800 text-white shadow-xl">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-neutral-400">Menu Items</CardTitle>
            <div className="p-2 bg-indigo-500/10 rounded-full">
              <Utensils className="h-4 w-4 text-indigo-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalMenuItems}</div>
            <p className="text-xs text-neutral-500 mt-1">Active items on the menu</p>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div variants={item} className="grid gap-6 md:grid-cols-2">
        {/* Recent Orders */}
        <Card className="bg-neutral-900 border-neutral-800 text-white">
          <CardHeader>
            <CardTitle>Recent Orders</CardTitle>
            <CardDescription className="text-neutral-400">Latest online and checkout orders.</CardDescription>
          </CardHeader>
          <CardContent>
            {recentOrders.length === 0 ? (
              <p className="text-sm text-neutral-500 py-4 text-center">No orders yet.</p>
            ) : (
              <Table>
                <TableHeader className="border-neutral-800">
                  <TableRow className="border-neutral-800 hover:bg-neutral-900/50">
                    <TableHead className="text-neutral-400">Customer</TableHead>
                    <TableHead className="text-neutral-400">Status</TableHead>
                    <TableHead className="text-neutral-400 text-right">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentOrders.map((order) => (
                    <TableRow key={order.id} className="border-neutral-800 hover:bg-neutral-800/30">
                      <TableCell className="font-medium">
                        <div>{order.customer_name}</div>
                        <div className="text-xs text-neutral-500">{order.phone_number}</div>
                      </TableCell>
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
                      <TableCell className="text-right font-medium">Rs. {order.subtotal.toFixed(2)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Recent Reservations */}
        <Card className="bg-neutral-900 border-neutral-800 text-white">
          <CardHeader>
            <CardTitle>Recent Reservations</CardTitle>
            <CardDescription className="text-neutral-400">Latest table reservation requests.</CardDescription>
          </CardHeader>
          <CardContent>
            {recentReservations.length === 0 ? (
              <p className="text-sm text-neutral-500 py-4 text-center">No reservations yet.</p>
            ) : (
              <Table>
                <TableHeader className="border-neutral-800">
                  <TableRow className="border-neutral-800 hover:bg-neutral-900/50">
                    <TableHead className="text-neutral-400">Customer</TableHead>
                    <TableHead className="text-neutral-400">Date/Time</TableHead>
                    <TableHead className="text-neutral-400">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentReservations.map((res) => (
                    <TableRow key={res.id} className="border-neutral-800 hover:bg-neutral-800/30">
                      <TableCell className="font-medium">
                        <div>{res.customer_name}</div>
                        <div className="text-xs text-neutral-500">{res.guest_count} guests</div>
                      </TableCell>
                      <TableCell>
                        <div>{format(new Date(res.reservation_date), 'MMM dd, yyyy')}</div>
                        <div className="text-xs text-neutral-500">{res.reservation_time}</div>
                      </TableCell>
                      <TableCell>
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                          res.reservation_status === 'approved' ? 'bg-emerald-500/10 text-emerald-400' :
                          res.reservation_status === 'pending' ? 'bg-amber-500/10 text-amber-400' :
                          'bg-red-500/10 text-red-400'
                        }`}>
                          {res.reservation_status}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  )
}
