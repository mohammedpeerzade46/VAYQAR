"use client"

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { ShoppingBag, Menu, X, Calendar, Sun, Moon } from 'lucide-react'
import { useCartStore } from '@/lib/cart-store'
import { Button } from '@/components/ui/button'
import { useTheme } from 'next-themes'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { ReservationDialog } from '@/components/reservation-dialog'

interface NavbarProps {
  onCartClick?: () => void
  onReserveClick?: () => void
}

export function Navbar({ onCartClick, onReserveClick }: NavbarProps = {}) {
  const [isScrolled, setIsScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [hoveredLink, setHoveredLink] = useState<string | null>(null)
  const totalItems = useCartStore((state) => state.getTotalItems())
  const setIsCartOpen = useCartStore((state) => state.setIsOpen)
  const [localReserveOpen, setLocalReserveOpen] = useState(false)
  const pathname = usePathname()
  
  const handleCartClick = () => onCartClick ? onCartClick() : setIsCartOpen(true)
  const handleReserveClick = () => onReserveClick ? onReserveClick() : setLocalReserveOpen(true)
  
  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href.includes('#')) {
      const [path, hash] = href.split('#')
      // If we are already on the homepage
      if (pathname === '/' || pathname === path) {
        const element = document.getElementById(hash)
        if (element) {
          e.preventDefault()
          element.scrollIntoView({ behavior: 'smooth', block: 'start' })
          setMobileMenuOpen(false)
        }
      }
    }
  }
  
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    
    // Check initial scroll position
    if (typeof window !== 'undefined' && window.scrollY > 50) {
      setIsScrolled(true)
    }

    const handleScroll = () => {
      window.requestAnimationFrame(() => {
        setIsScrolled((prev) => {
          const current = window.scrollY > 50
          return current === prev ? prev : current
        })
      })
    }
    
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const navItems = [
    { name: 'Home', href: '/#hero' },
    { name: 'Menu', href: '/#menu' },
    { name: 'Gallery', href: '/#gallery' },
    { name: 'About Us', href: '/#about' },
    { name: 'Contact Us', href: '/#contact' }
  ]

  return (
    <header className={`fixed top-0 left-0 w-full z-40 transition-all duration-500 pt-safe ${
      isScrolled 
        ? 'bg-background/80 backdrop-blur-md border-b border-border/20 py-4 shadow-luxury' 
        : 'bg-transparent py-6'
    }`}>
      <div className="max-w-7xl mx-auto px-5 md:px-8 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="group flex flex-col">
          <span className="text-2xl font-bold tracking-[0.2em] text-foreground transition-colors duration-300 font-heading">
            VAYQAR
          </span>
          <span className="text-[10px] text-ring uppercase tracking-[0.3em] font-semibold mt-0.5 group-hover:text-ring/80 transition-colors duration-300">
            Fine Levantine Cuisine
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8">
          {navItems.map((item) => (
            <Link 
              key={item.name} 
              href={item.href} 
              onClick={(e) => handleLinkClick(e, item.href)}
              className="relative py-2 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors duration-200 uppercase tracking-widest"
              onMouseEnter={() => setHoveredLink(item.name)}
              onMouseLeave={() => setHoveredLink(null)}
            >
              {item.name}
              <AnimatePresence>
                {hoveredLink === item.name && (
                  <motion.span
                    layoutId="nav-underline"
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-ring"
                    initial={{ opacity: 0, scaleX: 0.5 }}
                    animate={{ opacity: 1, scaleX: 1 }}
                    exit={{ opacity: 0, scaleX: 0.5 }}
                    transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                  />
                )}
              </AnimatePresence>
            </Link>
          ))}
        </nav>

        {/* Actions */}
        <div className="hidden md:flex items-center gap-6">
          {/* Theme Toggle Button */}
          {mounted && (
            <button
              onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
              className="p-2 text-muted-foreground hover:text-foreground transition-colors rounded-full border border-border/40 hover:border-ring/40 cursor-pointer"
              aria-label="Toggle theme"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  initial={{ rotate: -90, scale: 0.8, opacity: 0 }}
                  animate={{ rotate: 0, scale: 1, opacity: 1 }}
                  exit={{ rotate: 90, scale: 0.8, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  key={resolvedTheme}
                >
                  {resolvedTheme === 'dark' ? (
                    <Sun className="h-5 w-5 text-ring" />
                  ) : (
                    <Moon className="h-5 w-5 text-primary" />
                  )}
                </motion.div>
              </AnimatePresence>
            </button>
          )}

          {/* Cart Button */}
          <button 
            onClick={handleCartClick} 
            aria-label="Open cart"
            className="relative p-2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            <ShoppingBag className="h-6 w-6 stroke-[1.5]" />
            {mounted && (
              <AnimatePresence>
                {totalItems > 0 && (
                  <motion.span 
                    key={totalItems}
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.6, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 15 }}
                    className="absolute -top-1 -right-1 bg-ring text-white dark:text-black text-[10px] font-bold h-5 w-5 rounded-full flex items-center justify-center"
                  >
                    {totalItems}
                  </motion.span>
                )}
              </AnimatePresence>
            )}
          </button>

          {/* Book table */}
          <Button 
            onClick={handleReserveClick}
            className="bg-transparent border border-ring/50 text-ring hover:bg-ring hover:text-background transition-all duration-300 uppercase tracking-widest text-xs px-6 py-5 rounded-none font-semibold cursor-pointer"
          >
            <Calendar className="h-4 w-4 mr-2" /> Book Table
          </Button>
        </div>

        {/* Mobile Buttons */}
        <div className="flex items-center gap-4 md:hidden">
          {/* Mobile Theme Toggle */}
          {mounted && (
            <button
              onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
              className="p-2 text-muted-foreground hover:text-foreground transition-colors rounded-full border border-border/40 cursor-pointer"
              aria-label="Toggle theme"
            >
              {resolvedTheme === 'dark' ? (
                <Sun className="h-5 w-5 text-ring" />
              ) : (
                <Moon className="h-5 w-5 text-primary" />
              )}
            </button>
          )}

          <button 
            onClick={handleCartClick} 
            aria-label="Open cart mobile"
            className="relative p-2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            <ShoppingBag className="h-6 w-6 stroke-[1.5]" />
            {mounted && (
              <AnimatePresence>
                {totalItems > 0 && (
                  <motion.span 
                    key={totalItems}
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.6, opacity: 0 }}
                    className="absolute -top-1 -right-1 bg-ring text-white dark:text-black text-[10px] font-bold h-4 w-4 rounded-full flex items-center justify-center"
                  >
                    {totalItems}
                  </motion.span>
                )}
              </AnimatePresence>
            )}
          </button>
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)} 
            aria-label="Toggle mobile menu"
            className="p-2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="absolute top-full left-0 w-full bg-background/95 border-b border-border/40 backdrop-blur-lg flex flex-col p-5 md:p-8 space-y-4 md:hidden"
          >
            {navItems.map((item) => (
              <Link 
                key={item.name}
                href={item.href} 
                onClick={(e) => handleLinkClick(e, item.href)}
                className="text-[15px] font-medium text-muted-foreground hover:text-foreground py-4 border-b border-border/10 uppercase tracking-widest"
              >
                {item.name}
              </Link>
            ))}
            <Button 
              onClick={() => {
                setMobileMenuOpen(false)
                handleReserveClick()
              }}
              className="w-full bg-transparent border border-ring/50 text-ring hover:bg-ring hover:text-background transition-all duration-300 uppercase tracking-widest text-sm h-14 rounded-2xl cursor-pointer flex items-center justify-center mt-2"
            >
              Book Table
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
      <ReservationDialog isOpen={localReserveOpen} onClose={() => setLocalReserveOpen(false)} />
    </header>
  )
}
