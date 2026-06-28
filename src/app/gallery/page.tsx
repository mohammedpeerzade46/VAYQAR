"use client"

import { useState, useEffect } from 'react'
import { Navbar } from '@/components/navbar'
import { supabase } from '@/lib/supabase'
import { motion, AnimatePresence } from 'framer-motion'
import Image from 'next/image'

const FALLBACK_GALLERY_IMAGES = [
  { id: 'gal-1', image_url: 'https://images.unsplash.com/photo-1541518763669-27fef04b14ea?auto=format&fit=crop&q=80&w=800', alt: 'Cold Mezza Presentation' },
  { id: 'gal-2', image_url: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=800', alt: 'Grill Master at Work' },
  { id: 'gal-3', image_url: 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&q=80&w=800', alt: 'Luxury Lounge Seating' },
  { id: 'gal-4', image_url: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&q=80&w=800', alt: 'Mediterranean Feast' },
  { id: 'gal-5', image_url: 'https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&q=80&w=800', alt: 'Wine and Dine' },
  { id: 'gal-6', image_url: 'https://images.unsplash.com/photo-1600891964092-4316c288032e?auto=format&fit=crop&q=80&w=800', alt: 'Prime Steak' },
  { id: 'gal-7', image_url: 'https://images.unsplash.com/photo-1576402187878-974f70c890a5?auto=format&fit=crop&q=80&w=800', alt: 'Levant Spices' },
  { id: 'gal-8', image_url: 'https://images.unsplash.com/photo-1528605105345-5344ea20e269?auto=format&fit=crop&q=80&w=800', alt: 'Outdoor Seating' }
]

export default function GalleryPage() {
  const [images, setImages] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  useEffect(() => {
    async function fetchImages() {
      try {
        const { data, error } = await supabase
          .from('gallery')
          .select('*')
          .order('created_at', { ascending: false })

        if (error || !data || data.length === 0) {
          setImages(FALLBACK_GALLERY_IMAGES)
        } else {
          setImages(data)
        }
      } catch (err) {
        setImages(FALLBACK_GALLERY_IMAGES)
      } finally {
        setLoading(false)
      }
    }
    fetchImages()
  }, [])

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
      <Navbar />
      
      <main className="pt-32 pb-24 px-6 max-w-7xl mx-auto space-y-16">
        <section className="text-center space-y-4 max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <span className="text-ring font-bold uppercase tracking-[0.2em] text-xs block mb-4">
              Visual Experience
            </span>
            <h1 className="text-4xl md:text-6xl font-bold font-heading tracking-wide">
              The Art of Plating
            </h1>
            <div className="h-1 w-20 bg-ring mx-auto mt-6"></div>
          </motion.div>
        </section>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-ring"></div>
          </div>
        ) : (
          <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {images.map((img, idx) => (
              <motion.div 
                key={img.id || idx}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: (idx % 4) * 0.1, duration: 0.5 }}
                className={`relative overflow-hidden rounded-xl border border-border/40 shadow-sm cursor-pointer group bg-card ${
                  idx === 0 || idx === 7 ? 'col-span-2 row-span-2 aspect-square' : 'aspect-square'
                }`}
                onClick={() => setLightboxIndex(idx)}
              >
                <Image 
                  src={img.image_url} 
                  alt={img.alt || 'Gallery image'}
                  fill
                  sizes="(max-width: 768px) 50vw, 33vw"
                  className="object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-end p-6">
                  <span className="text-white text-xs font-semibold tracking-widest uppercase transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                    {img.alt || 'View Image'}
                  </span>
                </div>
              </motion.div>
            ))}
          </section>
        )}
      </main>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {lightboxIndex !== null && images[lightboxIndex] && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-md p-4 md:p-12 select-none"
            onClick={() => setLightboxIndex(null)}
          >
            <button 
              onClick={() => setLightboxIndex(null)}
              className="absolute top-6 right-6 text-white hover:text-ring transition-colors p-2 cursor-pointer z-50 bg-white/10 hover:bg-white/20 rounded-full"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-6 h-6">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>

            <button 
              onClick={(e) => {
                e.stopPropagation()
                setLightboxIndex(prev => prev !== null ? (prev - 1 + images.length) % images.length : null)
              }}
              className="absolute left-4 md:left-8 text-white hover:text-ring transition-colors p-3 cursor-pointer z-50 bg-white/10 hover:bg-white/20 rounded-full"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-6 h-6">
                <path d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            <motion.div 
              key={lightboxIndex}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="relative max-w-5xl w-full h-[70vh] md:h-[80vh] flex items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              <Image 
                src={images[lightboxIndex].image_url} 
                alt={images[lightboxIndex].alt || 'VAYQAR Culinary Experience'} 
                fill
                sizes="100vw"
                className="object-contain"
                priority
              />
            </motion.div>

            <button 
              onClick={(e) => {
                e.stopPropagation()
                setLightboxIndex(prev => prev !== null ? (prev + 1) % images.length : null)
              }}
              className="absolute right-4 md:right-8 text-white hover:text-ring transition-colors p-3 cursor-pointer z-50 bg-white/10 hover:bg-white/20 rounded-full"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-6 h-6">
                <path d="M9 5l7 7-7 7" />
              </svg>
            </button>

            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/80 text-xs md:text-sm font-sans tracking-widest text-center px-4 bg-black/60 py-2 rounded-full border border-white/10 backdrop-blur-sm">
              {lightboxIndex + 1} / {images.length} • {images[lightboxIndex].alt || 'VAYQAR Culinary Experience'}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
