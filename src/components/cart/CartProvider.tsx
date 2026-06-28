"use client"

import { CartDrawer } from './CartDrawer'
import { MobileCartSheet } from './MobileCartSheet'
import { FloatingCartBar } from './FloatingCartBar'
import { useEffect, useState } from 'react'

export function CartProvider() {
  const [mounted, setMounted] = useState(false)

  // Prevent hydration mismatch
  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  return (
    <>
      <CartDrawer />
      <MobileCartSheet />
      <FloatingCartBar />
    </>
  )
}
