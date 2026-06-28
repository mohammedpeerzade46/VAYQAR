"use client"

import { useCartStore } from '@/lib/cart-store'
import { motion, AnimatePresence } from 'framer-motion'
import { ShoppingBag } from 'lucide-react'
import { useEffect, useState } from 'react'

export function FloatingCartBar() {
  const { isOpen, setIsOpen, getTotalItems } = useCartStore()
  const [mounted, setMounted] = useState(false)

  // Prevent hydration issues
  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  const totalItems = getTotalItems()
  const isVisible = totalItems > 0 && !isOpen

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{
            duration: 0.5,
            ease: [0.16, 1, 0.3, 1] // equivalent to power3.out
          }}
          className="fixed z-40 md:bottom-8 md:left-8 md:right-auto right-6 left-auto flex items-center justify-center pointer-events-auto"
          style={{ bottom: 'calc(1.5rem + env(safe-area-inset-bottom, 0px))' }}
        >
          <motion.div
            animate={{
              y: [0, -6, 0]
            }}
            transition={{
              y: {
                repeat: Infinity,
                duration: 3.5,
                ease: "easeInOut"
              }
            }}
          >
            <button
              onClick={() => setIsOpen(true)}
              aria-label="Open Cart"
              className="relative flex items-center justify-center rounded-full bg-[#0D0A08]/75 dark:bg-[#0D0A08]/90 backdrop-blur-md border border-[#c9a84c]/30 shadow-[0_8px_32px_rgba(0,0,0,0.5),0_0_15px_rgba(201,168,76,0.12)] hover:shadow-[0_12px_40px_rgba(0,0,0,0.65),0_0_25px_rgba(201,168,76,0.28)] hover:border-[#c9a84c]/65 transition-all duration-300 cursor-pointer active:scale-95 group w-14 h-14 md:w-16 md:h-16"
            >
              {/* Ambient luxury glow inside button */}
              <div className="absolute inset-0.5 rounded-full bg-gradient-to-tr from-[#c9a84c]/5 to-transparent blur-sm pointer-events-none group-hover:bg-[#c9a84c]/10 transition-all duration-500" />
              
              {/* Center content: Cart icon + Total count (e.g. 🛒 3) */}
              <div className="flex items-center justify-center gap-1.5 select-none z-10">
                <ShoppingBag className="w-5 h-5 md:w-5.5 md:h-5.5 text-[#c9a84c] group-hover:scale-105 transition-transform duration-300 stroke-[2]" />
                <span className="text-[#c9a84c] font-sans font-extrabold text-xs md:text-sm tracking-tight">{totalItems}</span>
              </div>
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
