"use client"

import { Navbar } from '@/components/navbar'
import { motion } from 'framer-motion'
import Image from 'next/image'

export default function AboutPage() {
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
              Our Story
            </span>
            <h1 className="text-4xl md:text-6xl font-bold font-heading tracking-wide">
              A Legacy of Flavor
            </h1>
            <div className="h-1 w-20 bg-ring mx-auto mt-6"></div>
          </motion.div>
        </section>

        {/* Content Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="space-y-6"
          >
            <h2 className="text-3xl font-heading text-foreground">The Birth of VAYQAR</h2>
            <p className="text-muted-foreground leading-relaxed">
              Rooted in the ancient culinary traditions of the Levant, VAYQAR began as a humble tribute to the rich, aromatic spices of the Mediterranean. Our founders envisioned a space where time-honored recipes could be reimagined with modern culinary artistry.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              Every dish tells a story of generations past, bringing together rare herbs from dry mountain regions, rich organic olive oil, and premium techniques to create a dining experience that is both nostalgic and innovative.
            </p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative aspect-square md:aspect-[4/5] rounded-2xl overflow-hidden shadow-2xl border border-border/40"
          >
            <Image 
              src="https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&q=80&w=800" 
              alt="VAYQAR Ambiance"
              fill
              className="object-cover hover:scale-105 transition-transform duration-700"
            />
          </motion.div>
        </section>

        {/* Philosophy Section */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="order-2 md:order-1 relative aspect-video md:aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl border border-border/40"
          >
            <Image 
              src="https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=800" 
              alt="VAYQAR Cuisine"
              fill
              className="object-cover hover:scale-105 transition-transform duration-700"
            />
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="order-1 md:order-2 space-y-6"
          >
            <h2 className="text-3xl font-heading text-foreground">Our Philosophy</h2>
            <p className="text-muted-foreground leading-relaxed">
              We believe that food is more than sustenance—it is a sensory dialogue. By sourcing the finest organic ingredients and preparing them with charcoal-fired authenticity, we honor the integrity of Mediterranean gastronomy.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              At VAYQAR, hospitality is an ancient art form. From our organic raw stone interiors to the warm copper details, every element is designed to transport you to a Beirut summer sunset.
            </p>
          </motion.div>
        </section>
      </main>
    </div>
  )
}
