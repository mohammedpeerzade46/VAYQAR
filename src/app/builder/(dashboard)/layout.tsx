"use client"
 
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Menu as MenuIcon, Image as ImageIcon, Calendar, LogOut, Sparkles, X } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { AuthGuard } from '@/components/auth-guard'
import { toast } from 'sonner'
 
export default function BuilderDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  // Close sidebar on route change
  useEffect(() => {
    setIsSidebarOpen(false)
  }, [pathname])
 
  const navItems = [
    { name: 'Dashboard', href: '/builder', icon: LayoutDashboard },
    { name: 'Home Landing', href: '/builder/landing', icon: Sparkles },
    { name: 'Menu Items', href: '/builder/menu', icon: MenuIcon },
    { name: 'Media', href: '/builder/media', icon: ImageIcon },
    { name: 'Reservations & Orders', href: '/builder/reservations', icon: Calendar },
  ]

  const handleLogout = async () => {
    try {
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
      const supabaseConfigured = url.startsWith('http') && !url.includes('your_')
      if (supabaseConfigured) {
        await supabase.auth.signOut()
      } else {
        localStorage.removeItem('vayqar_local_admin')
      }
      toast.success('Logged out successfully')
      router.push('/builder/login')
    } catch (error) {
      toast.error('Failed to log out')
    }
  }

  return (
    <AuthGuard>
      <div className="dark flex h-screen bg-neutral-950 text-white overflow-hidden w-full">
        {/* Mobile Sidebar Overlay */}
        {isSidebarOpen && (
          <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        {/* Sidebar */}
        <aside 
          className={`fixed inset-y-0 left-0 z-50 w-64 border-r border-neutral-800/70 bg-neutral-900/95 backdrop-blur-xl flex flex-col shrink-0 transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${
            isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {/* Brand */}
          <div className="px-6 py-7 border-b border-neutral-800/60 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="h-7 w-1 rounded-full bg-gradient-to-b from-amber-400 to-amber-600" />
              <div>
                <h1 className="text-xl font-bold tracking-[0.15em] text-white leading-none">
                  VAYQAR
                </h1>
                <p className="text-[10px] text-neutral-500 uppercase tracking-widest font-semibold mt-0.5">
                  Builder
                </p>
              </div>
            </div>
            {/* Mobile Close Button */}
            <button 
              className="md:hidden p-2 -mr-2 text-neutral-400 hover:text-white"
              onClick={() => setIsSidebarOpen(false)}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-3 py-5 space-y-1">
            {navItems.map((item) => {
              const isActive =
                pathname === item.href ||
                (pathname.startsWith(`${item.href}/`) && item.href !== '/builder')
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`relative flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group ${
                    isActive
                      ? 'bg-neutral-800/80 text-white'
                      : 'text-neutral-500 hover:text-neutral-200 hover:bg-neutral-800/40'
                  }`}
                >
                  {/* Active left-border accent */}
                  {isActive && (
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-0.5 rounded-r-full bg-amber-400" />
                  )}
                  <item.icon
                    className={`h-4 w-4 shrink-0 transition-colors ${
                      isActive ? 'text-amber-400' : 'text-neutral-500 group-hover:text-neutral-300'
                    }`}
                  />
                  <span className="text-sm font-medium">{item.name}</span>
                </Link>
              )
            })}
          </nav>

          {/* Logout */}
          <div className="px-3 py-4 border-t border-neutral-800/60">
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 px-3 py-2.5 w-full rounded-lg text-neutral-500 hover:text-red-400 hover:bg-red-400/8 transition-all duration-200 group"
            >
              <LogOut className="h-4 w-4 shrink-0 group-hover:text-red-400 transition-colors" />
              <span className="text-sm font-medium">Log out</span>
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* Mobile Top Header */}
          <header className="md:hidden flex items-center justify-between px-4 h-16 border-b border-neutral-800/70 bg-neutral-900/50 backdrop-blur-md pt-safe">
            <div className="flex items-center gap-2">
              <div className="h-5 w-1 rounded-full bg-gradient-to-b from-amber-400 to-amber-600" />
              <span className="font-bold tracking-widest">VAYQAR</span>
            </div>
            <button 
              className="p-2 -mr-2 text-neutral-400 hover:text-white transition-colors"
              onClick={() => setIsSidebarOpen(true)}
            >
              <MenuIcon className="w-6 h-6" />
            </button>
          </header>

          <main className="flex-1 overflow-y-auto bg-neutral-950 pb-safe">
            {children}
          </main>
        </div>
      </div>
    </AuthGuard>
  )
}
