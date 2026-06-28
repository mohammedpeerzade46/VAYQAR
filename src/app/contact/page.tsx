"use client"

import { Navbar } from '@/components/navbar'
import { motion } from 'framer-motion'
import { MapPin, Phone, Mail, Clock, MessageCircle, Utensils } from 'lucide-react'
import Image from 'next/image'

export default function ContactPage() {
  const bulkOrderWhatsAppLink = "https://wa.me/96171000000?text=Hello%20VAYQAR!%20I%20want%20to%20make%20a%20bulk%20order."

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
      <Navbar />
      
      <main className="pt-32 pb-24 px-6 max-w-7xl mx-auto space-y-24">
        {/* Header Section */}
        <section className="text-center space-y-6 max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <span className="text-ring font-bold uppercase tracking-[0.2em] text-xs block mb-4">
              Get in Touch
            </span>
            <h1 className="text-4xl md:text-6xl font-bold font-heading tracking-wide">
              Contact VAYQAR
            </h1>
            <div className="h-1 w-20 bg-ring mx-auto mt-6"></div>
          </motion.div>
        </section>

        {/* Contact Info Grid */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="bg-card border border-border/40 p-10 rounded-2xl flex flex-col items-center text-center space-y-4 shadow-sm hover:border-ring/50 transition-colors"
          >
            <div className="h-14 w-14 rounded-full bg-muted flex items-center justify-center">
              <MapPin className="h-6 w-6 text-ring" />
            </div>
            <h3 className="font-heading text-xl font-bold">Location</h3>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Premium District<br />
              Beirut, Lebanon
            </p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="bg-card border border-border/40 p-10 rounded-2xl flex flex-col items-center text-center space-y-4 shadow-sm hover:border-ring/50 transition-colors"
          >
            <div className="h-14 w-14 rounded-full bg-muted flex items-center justify-center">
              <Phone className="h-6 w-6 text-ring" />
            </div>
            <h3 className="font-heading text-xl font-bold">Reservations</h3>
            <p className="text-muted-foreground text-sm leading-relaxed">
              +961 71 000 000<br />
              Available via WhatsApp
            </p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
            className="bg-card border border-border/40 p-10 rounded-2xl flex flex-col items-center text-center space-y-4 shadow-sm hover:border-ring/50 transition-colors"
          >
            <div className="h-14 w-14 rounded-full bg-muted flex items-center justify-center">
              <Clock className="h-6 w-6 text-ring" />
            </div>
            <h3 className="font-heading text-xl font-bold">Opening Hours</h3>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Everyday<br />
              12:00 PM - 12:00 AM
            </p>
          </motion.div>
        </section>

        {/* Bulk Order Section */}
        <section className="bg-muted border border-border/40 rounded-3xl p-10 md:p-16 relative overflow-hidden">
          {/* Subtle Background Pattern */}
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5" />
          
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="space-y-6"
            >
              <div className="inline-flex items-center gap-2 bg-background px-4 py-2 rounded-full border border-border">
                <Utensils className="h-4 w-4 text-ring" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Catering & Events</span>
              </div>
              <h2 className="text-3xl md:text-5xl font-heading font-bold text-foreground leading-tight">
                Bulk Orders for Your Special Occasions
              </h2>
              <p className="text-muted-foreground text-lg leading-relaxed">
                Elevate your private events, corporate gatherings, or family celebrations with the authentic taste of VAYQAR. We offer customized premium catering packages.
              </p>
              
              <a 
                href={bulkOrderWhatsAppLink} 
                target="_blank" 
                rel="noreferrer"
                className="inline-flex items-center gap-3 bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold uppercase tracking-wider px-8 py-4 rounded-xl transition-all shadow-lg hover:shadow-xl mt-4"
              >
                <MessageCircle className="h-5 w-5" /> Inquire via WhatsApp
              </a>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="relative aspect-video lg:aspect-square rounded-2xl overflow-hidden shadow-2xl border border-gold/20"
            >
              <div className="relative w-full h-full">
                <Image 
                  src="https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&q=80&w=1000" 
                  alt="VAYQAR Catering Spread" 
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover hover:scale-105 transition-transform duration-700"
                />
              </div>
            </motion.div>
          </div>
        </section>

      </main>
    </div>
  )
}
