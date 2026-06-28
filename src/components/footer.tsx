"use client"

import Link from 'next/link'
import { Phone, MapPin } from 'lucide-react'
import { motion } from 'framer-motion'
import { useState } from 'react'
import { ReservationDialog } from '@/components/reservation-dialog'

export function Footer() {
  const [isReservationOpen, setIsReservationOpen] = useState(false)

  return (
    <>
      <ReservationDialog isOpen={isReservationOpen} onClose={() => setIsReservationOpen(false)} />
      
      <footer className="bg-card border-t border-border/40 py-16 px-6 text-muted-foreground transition-colors duration-500 mt-auto">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
          
          {/* Col 1 */}
          <div className="space-y-4">
            <h3 className="text-xl font-bold tracking-[0.2em] text-foreground font-heading">VAYQAR</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Fine Levantine dining experiences bringing time-honored recipe histories into modern culinary architecture.
            </p>
          </div>

          {/* Col 2 */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase text-foreground tracking-[0.2em]">Gastronomy</h4>
            <ul className="space-y-2 text-xs">
              <li><Link href="/about" className="hover:text-ring transition-colors">The Story</Link></li>
              <li><Link href="/menu" className="hover:text-ring transition-colors">Menu Selections</Link></li>
              <li><Link href="/gallery" className="hover:text-ring transition-colors">Vibe Gallery</Link></li>
            </ul>
          </div>

          {/* Col 3 */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase text-foreground tracking-[0.2em]">Contact Us</h4>
            <ul className="space-y-2 text-xs">
              <li className="flex items-center gap-2"><Phone className="h-3.5 w-3.5 text-ring" /> +961 71 000 000</li>
              <li className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5 text-ring" /> Premium District, Beirut</li>
            </ul>
          </div>

          {/* Col 4 */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase text-foreground tracking-[0.2em]">Secure Reservations</h4>
            <p className="text-xs text-muted-foreground">
              Confirm your reservation slot through our real-time portal.
            </p>
            <motion.button 
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setIsReservationOpen(true)}
              className="bg-transparent border border-ring hover:bg-ring hover:text-black dark:hover:text-background text-ring font-bold uppercase tracking-wider text-[10px] py-3.5 px-6 transition-all duration-300 w-full rounded-xl cursor-pointer"
            >
              Book Dinner Seat
            </motion.button>
          </div>

        </div>

        <div className="max-w-7xl mx-auto border-t border-border/20 mt-12 pt-8 flex flex-col md:flex-row items-center justify-between text-xs text-muted-foreground gap-4">
          <p>© 2026 VAYQAR Restaurant Group. All Rights Reserved.</p>
          <div className="flex gap-6">
            <Link href="/privacy-policy" className="hover:text-ring transition-colors">Privacy Policy</Link>
            <Link href="/security" className="hover:text-ring transition-colors">Security</Link>
          </div>
        </div>
      </footer>
    </>
  )
}
