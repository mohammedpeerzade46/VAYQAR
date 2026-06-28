"use client"

import { useState, useEffect, useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { Navbar } from '@/components/navbar'
import { ReservationDialog } from '@/components/reservation-dialog'
import { useCartStore } from '@/lib/cart-store'
import { toast, Toaster } from 'sonner'
import { useTheme } from 'next-themes'
import { MenuBookCover } from '@/components/menu/MenuBookCover'
import {
  Sparkles,
  Utensils,
  ArrowRight,
  Heart,
  Star,
  Leaf,
  Flame,
  MapPin,
  Phone,
  Mail,
  Clock,
  MessageCircle,
  Eye
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import gsap from 'gsap'
import { MotionPathPlugin } from 'gsap/MotionPathPlugin'

gsap.registerPlugin(MotionPathPlugin)

// ─── Fallback data ────────────────────────────────────────────────────────────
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

const FALLBACK_CATEGORIES = [
  { id: 'cat-1', name: 'Cold & Hot Mezza', slug: 'mezza' },
  { id: 'cat-2', name: 'Premium Grills',   slug: 'grills' },
  { id: 'cat-3', name: 'Signature Mains',  slug: 'mains' },
  { id: 'cat-4', name: 'Levant Desserts',  slug: 'desserts' }
]

const FALLBACK_ITEMS = [
  { id: 'item-1', category_id: 'cat-1', name: 'Artisanal Smoked Hummus',   description: 'Creamy organic chickpeas whipped with premium tahini, organic green olive oil, smoked paprika, and micro herbs.', price: 14.00, image_url: 'https://images.unsplash.com/photo-1541518763669-27fef04b14ea?auto=format&fit=crop&q=80&w=800', availability: true },
  { id: 'item-2', category_id: 'cat-1', name: 'Heirloom Tabbouleh Rose',   description: 'Finely chopped Italian parsley, heirloom ruby cherry tomatoes, organic mint, burghul, and a delicate splash of rosewater.', price: 16.50, image_url: 'https://images.unsplash.com/photo-1608897013039-887f21d8c804?auto=format&fit=crop&q=80&w=800', availability: true },
  { id: 'item-3', category_id: 'cat-2', name: 'Wagyu Kafta Kebab',         description: 'Charcoal-grilled Wagyu beef infused with fine vayqar, chopped parsley, and organic onions.', price: 38.00, image_url: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=800', availability: true },
  { id: 'item-4', category_id: 'cat-2', name: 'Lollipop Lamb Chops',       description: 'Perfectly marinated Australian lamb chops charred over natural oak coals.', price: 42.00, image_url: 'https://images.unsplash.com/photo-1603048588665-791ca8aea617?auto=format&fit=crop&q=80&w=800', availability: true },
  { id: 'item-5', category_id: 'cat-3', name: 'Truffle Sayadieh',          description: 'Black sea bass over spiced wild rice with truffle-infused tahini tarator.', price: 46.00, image_url: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&q=80&w=800', availability: true },
  { id: 'item-6', category_id: 'cat-4', name: 'Pistachio Knafeh Nest',     description: 'Warm crispy pastry soaked in orange blossom honey, crowned with Aleppo pistachios.', price: 18.00, image_url: 'https://images.unsplash.com/photo-1519676867240-f03562e64548?auto=format&fit=crop&q=80&w=800', availability: true }
]

const FALLBACK_FEATURED_ITEMS = [
  {
    id: 'feat-1',
    title: 'Modern Levant Masterpiece',
    subtitle: 'Charcoal-grilled fusion infused with rare organic Levant spices',
    image_url: '/hero/dish_placeholder_1.png',
    popup_cards: [
      { id: 'c1', type: 'rating',   title: '4.9/5 Rating',      subtitle: 'From 2K+ reviews',   delay: 0.1, position: 'top-right' },
      { id: 'c2', type: 'chef',     title: "Chef's Choice",      subtitle: 'Signature Creation', delay: 0.3, position: 'middle-right' },
      { id: 'c3', type: 'favorite', title: 'Customer Favorite',  subtitle: 'Ordered by 10K+',   delay: 0.5, position: 'bottom-right' }
    ],
    linked_menu_item: 'item-3',
    is_visible: true,
    display_order: 1
  },
  {
    id: 'feat-2',
    title: 'The Herb-Infused Signature',
    subtitle: 'Slow-roasted delicacy served on a bed of gold-pressed olive oil',
    image_url: '/hero/dish_placeholder_2.png',
    popup_cards: [
      { id: 'c4', type: 'fresh', title: 'Farm Fresh',         subtitle: '100% Organic',        delay: 0.2, position: 'top-left' },
      { id: 'c5', type: 'chef',  title: 'Chef Recommendation',subtitle: 'Artisanal Selection', delay: 0.4, position: 'bottom-right' }
    ],
    linked_menu_item: 'item-1',
    is_visible: true,
    display_order: 2
  },
  {
    id: 'feat-3',
    title: 'Sweet Blossom Finale',
    subtitle: 'A delicate Levant honey nest encrusted in Aleppo pistachios',
    image_url: '/hero/dish_placeholder_3.png',
    popup_cards: [
      { id: 'c6', type: 'trending', title: 'Trending Now',      subtitle: 'Most Loved Dish', delay: 0.1, position: 'bottom-left' },
      { id: 'c7', type: 'favorite', title: 'Customer Favorite', subtitle: 'Award Winning',   delay: 0.3, position: 'top-right' }
    ],
    linked_menu_item: 'item-6',
    is_visible: true,
    display_order: 3
  }
]

// ─── Animation variants ───────────────────────────────────────────────────────
const textVariants: any = {
  initial: { opacity: 0, y: 28 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
  exit:    { opacity: 0, y: -20, transition: { duration: 0.35, ease: [0.55, 0, 1, 0.45] } }
}

const makeCardVariants = (delay: number): any => ({
  initial: { opacity: 0, scale: 0.82, y: 14 },
  animate: { opacity: 1, scale: 1,    y: 0,
    transition: { delay: delay + 0.7, duration: 0.42, ease: [0.22, 1, 0.36, 1] }
  },
  exit: { opacity: 0, scale: 0.9, transition: { duration: 0.2 } }
})

const CARD_POSITIONS: Record<string, string> = {
  'top-left':    'top-[8%]   left-[0%]   md:left-[4%]',
  'top-right':   'top-[8%]   right-[0%]  md:right-[4%]',
  'bottom-left': 'bottom-[12%] left-[0%] md:left-[4%]',
  'bottom-right':'bottom-[12%] right-[0%] md:right-[4%]',
  'middle-right':'top-[42%]  right-[0%]  md:right-[2%]',
}

interface HomeClientProps {
  initialCategories: any[]
  initialMenuItems: any[]
  initialGalleryImages: any[]
  initialFeaturedItems: any[]
}

export default function HomeClient({
  initialCategories,
  initialMenuItems,
  initialGalleryImages,
  initialFeaturedItems
}: HomeClientProps) {
  const router = useRouter()
  const categories = initialCategories
  const menuItems = initialMenuItems
  const galleryImages = initialGalleryImages
  const featuredItems = initialFeaturedItems
  const [currentSlide,   setCurrentSlide]   = useState(0)
  const [isReservationOpen, setIsReservationOpen] = useState(false)
  const [lightboxIndex,  setLightboxIndex]  = useState<number | null>(null)
  const [mounted,        setMounted]        = useState(false)
  const tlRef = useRef<gsap.core.Timeline | null>(null)
  
  const onDishMount = (el: HTMLDivElement | null) => {
    if (tlRef.current) {
      tlRef.current.kill()
      tlRef.current = null
    }
    if (!el) return
    gsap.killTweensOf(el)
    const tl = gsap.timeline()
    tlRef.current = tl
    tl.fromTo(
      el,
      { autoAlpha: 0, scale: 0.86, x: 240, y: -180, rotate: 22 },
      {
        duration: 2.2,
        ease: 'power3.out',
        autoAlpha: 1,
        scale: 1,
        motionPath: {
          path: "M240,-180 A240,180 0 0,1 0,0",
          autoRotate: false
        },
        rotate: 0,
        onComplete: () => {
          gsap.to(el, {
            y: -10,
            rotate: 1,
            repeat: -1,
            yoyo: true,
            duration: 6,
            ease: 'sine.inOut'
          })
        }
      }
    )
  }

  const { resolvedTheme } = useTheme()
  const setIsCartOpen = useCartStore((s) => s.setIsOpen)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (featuredItems.length <= 1) return
    const t = setInterval(() => setCurrentSlide(p => (p + 1) % featuredItems.length), 6500)
    return () => clearInterval(t)
  }, [featuredItems.length])

  // Handle scroll trigger on hash mount
  useEffect(() => {
    if (window.location.hash) {
      const id = window.location.hash.substring(1)
      const element = document.getElementById(id)
      if (element) {
        const t = setTimeout(() => {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }, 500)
        return () => clearTimeout(t)
      }
    }
  }, [])

  const getCardIcon = (type: string) => {
    switch (type) {
      case 'rating':   return <Star     className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
      case 'chef':     return <Utensils className="h-3.5 w-3.5 text-[#FF8A00]" />
      case 'fresh':    return <Leaf     className="h-3.5 w-3.5 text-emerald-500" />
      case 'trending': return <Flame    className="h-3.5 w-3.5 text-red-500" />
      case 'favorite': return <Heart    className="h-3.5 w-3.5 text-rose-500 fill-rose-500" />
      default:         return <Sparkles className="h-3.5 w-3.5 text-[#FF8A00]" />
    }
  }

  const slide = featuredItems[currentSlide]
  const bulkOrderWhatsAppLink = "https://wa.me/96171000000?text=Hello%20VAYQAR!%20I%20want%20to%20make%20a%20bulk%20order."

  return (
    <div className="luxury-landing-bg text-foreground min-h-screen font-sans antialiased selection:bg-ring selection:text-black">
      <Toaster position="bottom-right" theme={mounted && resolvedTheme === 'dark' ? 'dark' : 'light'} />
      <Navbar onCartClick={() => setIsCartOpen(true)} onReserveClick={() => setIsReservationOpen(true)} />
      <ReservationDialog isOpen={isReservationOpen} onClose={() => setIsReservationOpen(false)} />

      {/* ─── HERO SECTION ─── */}
      <section id="hero" className="relative min-h-screen w-full flex items-center justify-center overflow-hidden bg-transparent pt-16">
        <div className="max-w-7xl mx-auto px-5 md:px-8 w-full relative z-10">
          {featuredItems.length > 0 && slide && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center min-h-[calc(100vh-8rem)]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`txt-${slide.id}`}
                  className="lg:col-span-6 space-y-7 flex flex-col justify-center order-2 lg:order-1"
                  variants={textVariants} initial="initial" animate="animate" exit="exit"
                >
                  <div className="flex items-center gap-2">
                    <span className="h-px w-8 bg-[#C6A15B]/60" />
                    <span className="text-[#C6A15B] font-bold uppercase tracking-[0.35em] text-[10px] flex items-center gap-1.5">
                      <Sparkles className="h-3 w-3" /> EXPERIENCE THE ART OF DINING
                    </span>
                  </div>
                  <h1 className="text-[42px] md:text-6xl xl:text-7xl font-bold font-serif text-neutral-900 dark:text-neutral-50 leading-[1.05] tracking-tight select-none">
                    {slide.title}
                  </h1>
                  <p className="text-[15px] md:text-base font-light text-neutral-600 dark:text-neutral-300 max-w-xl leading-relaxed">
                    {slide.subtitle}
                  </p>
                  <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
                    <Link href="/menu?openBook=true" className="w-full sm:w-auto">
                      <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
                        className="group w-full sm:w-auto bg-[#c9a84c] text-white dark:text-black font-bold uppercase tracking-[0.2em] text-xs h-14 px-7 md:px-8 rounded-2xl flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-[#c9a84c]/25"
                      >
                        Explore Menu <ArrowRight className="h-4 w-4" />
                      </motion.div>
                    </Link>
                  </div>
                </motion.div>
              </AnimatePresence>

              <div className="lg:col-span-6 relative flex items-center justify-center order-1 lg:order-2 mt-8 md:mt-0 h-[360px] sm:h-[420px] md:h-[540px] w-full">
                <AnimatePresence>
                  <motion.div
                    key={`dish-${slide.id}`}
                    ref={onDishMount}
                    className="absolute w-[80%] md:w-[75%] cursor-pointer z-10 group"
                    exit={{ opacity: 0, x: -140, y: 180, rotate: -15, scale: 0.92, transition: { duration: 0.8, ease: 'easeIn' } }}
                    onClick={() => router.push(slide.linked_menu_item ? `/menu?item=${slide.linked_menu_item}&openBook=true` : '/menu?openBook=true')}
                  >
                    <div className="w-full h-auto drop-shadow-[0_20px_50px_rgba(0,0,0,0.18)] dark:drop-shadow-[0_20px_50px_rgba(255,255,255,0.05)] group-hover:scale-105 transition-transform duration-700">
                      <Image
                        src={slide.image_url}
                        alt={slide.title}
                        width={600}
                        height={600}
                        priority
                        className="w-full h-auto object-contain"
                        style={{ clipPath: 'circle(46% at 50% 50%)' }}
                      />
                    </div>
                  </motion.div>
                </AnimatePresence>
                <AnimatePresence>
                  {slide.popup_cards?.map((card: any) => {
                    const v = makeCardVariants(card.delay || 0.2)
                    const pos = CARD_POSITIONS[card.position] ?? 'top-[8%] right-[2%]'
                    const floatDur = 3.8 + (card.delay || 0) * 1.5
                    return (
                      <motion.div key={`${slide.id}-${card.id}`}
                        className={`absolute ${pos} z-20`}
                        variants={v} initial="initial" animate="animate" exit="exit"
                      >
                        <div
                          className="bg-white/78 dark:bg-black/40 backdrop-blur-lg border border-white/80 dark:border-white/10 px-2.5 py-1.5 md:px-3.5 md:py-2.5 rounded-2xl flex items-center gap-2 md:gap-2.5 cursor-pointer"
                          style={{ boxShadow: '0 8px 24px -6px rgba(0,0,0,0.06)', animation: `cardFloat ${floatDur}s ease-in-out infinite`, animationDelay: `${card.delay || 0}s` }}
                          onClick={() => router.push(slide.linked_menu_item ? `/menu?item=${slide.linked_menu_item}&openBook=true` : '/menu?openBook=true')}
                        >
                          <div className="p-1.5 bg-[#c9a84c]/10 rounded-lg shrink-0">{getCardIcon(card.type)}</div>
                          <div className="min-w-[72px] md:min-w-[90px]">
                            <h4 className="text-[11px] md:text-xs font-bold text-neutral-900 dark:text-neutral-100 leading-tight">{card.title}</h4>
                            <p className="text-[9px] md:text-[10px] text-neutral-500 dark:text-neutral-400 leading-normal">{card.subtitle}</p>
                          </div>
                        </div>
                      </motion.div>
                    )
                  })}
                </AnimatePresence>

              </div>
            </div>
          )}
        </div>

        {featuredItems.length > 1 && (
          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-2.5 z-20">
            {featuredItems.map((_, i) => (
              <button key={i} onClick={() => setCurrentSlide(i)}
                className={`h-2.5 rounded-full cursor-pointer ${i === currentSlide ? 'w-7 bg-[#c9a84c]' : 'w-2.5 bg-neutral-300 dark:bg-neutral-700 hover:bg-neutral-400'}`}
                style={{ transition: 'width 0.35s ease, background-color 0.25s ease', boxShadow: i === currentSlide ? '0 0 10px rgba(201,168,76,0.38)' : 'none' }}
              />
            ))}
          </div>
        )}
      </section>

      {/* ─── FEATURED MENU BOOK SECTION ─── */}
      <section id="menu" className="py-20 md:py-28 relative overflow-hidden bg-transparent border-t border-[#c9a84c]/10">
        <div className="absolute inset-0 pointer-events-none opacity-20"
          style={{ background: 'radial-gradient(circle at center, rgba(197,168,128,0.08) 0%, transparent 70%)' }} />
        <div className="max-w-6xl mx-auto px-5 md:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ type: "spring", stiffness: 100, damping: 18 }}
              className="lg:col-span-6 flex justify-center"
            >
              <Link href="/menu?openBook=true" className="group w-full flex justify-center">
                <MenuBookCover
                  isMenuLight={mounted ? resolvedTheme === 'dark' : false}
                  variant="desktop"
                  className="max-w-sm shadow-2xl animate-ambient-float-slow"
                />
              </Link>
            </motion.div>
            <motion.div initial={{ opacity: 0, x: 40 }} whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ type: 'spring', stiffness: 90, damping: 20 }}
              className="lg:col-span-6 space-y-8 flex flex-col justify-center"
            >
              <div className="space-y-4">
                <span className="text-ring font-bold uppercase tracking-[0.3em] text-xs flex items-center gap-2">
                  <span className="h-px w-6 bg-ring/50" /> THE GASTRONOMIC TOME
                </span>
                <h2 className="text-[32px] leading-[1.1] md:text-5xl font-bold font-serif text-foreground">
                  A Realistic Digital Culinary Archive
                </h2>
                <div className="h-0.5 w-20 bg-ring" />
              </div>
              <div className="space-y-4 text-muted-foreground text-[15px] md:text-base leading-relaxed font-light">
                <p>We invite you to experience our menu not as a simple list of ingredients, but as an interactive visual journey. Browse our premium digital book, handcrafted with realistic page curls and parchment texture sheets.</p>
                <p>Explore sensory masterpieces from our Hot &amp; Cold Mezza, charcoal-fired Premium Grills, and brilliant orange-blossom Levant Desserts.</p>
              </div>
              <div className="pt-2">
                <Link href="/menu?openBook=true" className="inline-block">
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                    className="inline-flex items-center justify-center gap-2.5 bg-ring text-white dark:text-black font-bold uppercase tracking-[0.2em] text-xs h-14 px-7 md:px-8 rounded-2xl shadow-lg cursor-pointer"
                    style={{ transition: 'background-color 0.2s' }}
                  >
                    Open The Digital Menu <Utensils className="h-4 w-4" />
                  </motion.div>
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── ABOUT US SECTION ─── */}
      <section id="about" className="py-20 md:py-28 relative overflow-hidden bg-transparent border-t border-[#c9a84c]/10">
        <div className="max-w-6xl mx-auto px-5 md:px-8 relative z-10 space-y-20">
          <div className="text-center space-y-4 max-w-3xl mx-auto">
            <span className="text-ring font-bold uppercase tracking-[0.3em] text-xs flex items-center justify-center gap-2">
              <span className="h-px w-6 bg-ring/50" /> OUR STORY
            </span>
            <h2 className="text-[32px] leading-[1.1] md:text-5xl font-bold font-serif text-foreground">
              A Legacy of Flavor
            </h2>
            <div className="h-0.5 w-20 bg-ring mx-auto" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              className="space-y-6"
            >
              <h3 className="text-3xl font-heading text-foreground font-serif tracking-wide">The Birth of VAYQAR</h3>
              <p className="text-muted-foreground leading-relaxed font-light">
                Rooted in the ancient culinary traditions of the Levant, VAYQAR began as a humble tribute to the rich, aromatic spices of the Mediterranean. Our founders envisioned a space where time-honored recipes could be reimagined with modern culinary artistry.
              </p>
              <p className="text-muted-foreground leading-relaxed font-light">
                Every dish tells a story of generations past, bringing together rare herbs from dry mountain regions, rich organic olive oil, and premium techniques to create a dining experience that is both nostalgic and innovative.
              </p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.1 }}
              className="relative aspect-square md:aspect-[4/5] rounded-2xl overflow-hidden shadow-2xl border border-border/40"
            >
              <Image 
                src="https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&q=80&w=800" 
                alt="VAYQAR Ambiance"
                fill
                className="object-cover hover:scale-105 transition-transform duration-700"
              />
            </motion.div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.1 }}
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
              viewport={{ once: true, amount: 0.1 }}
              className="order-1 md:order-2 space-y-6"
            >
              <h3 className="text-3xl font-heading text-foreground font-serif tracking-wide">Our Philosophy</h3>
              <p className="text-muted-foreground leading-relaxed font-light">
                We believe that food is more than sustenance—it is a sensory dialogue. By sourcing the finest organic ingredients and preparing them with charcoal-fired authenticity, we honor the integrity of Mediterranean gastronomy.
              </p>
              <p className="text-muted-foreground leading-relaxed font-light">
                At VAYQAR, hospitality is an ancient art form. From our organic raw stone interiors to the warm copper details, every element is designed to transport you to a Beirut summer sunset.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── GALLERY SECTION ─── */}
      <section id="gallery" className="py-20 md:py-28 relative overflow-hidden bg-transparent border-t border-[#c9a84c]/10">
        <div className="max-w-6xl mx-auto px-5 md:px-8 relative z-10 space-y-16">
          <div className="text-center space-y-4 max-w-3xl mx-auto">
            <span className="text-ring font-bold uppercase tracking-[0.3em] text-xs flex items-center justify-center gap-2">
              <span className="h-px w-6 bg-ring/50" /> VISUAL EXPERIENCE
            </span>
            <h2 className="text-[32px] leading-[1.1] md:text-5xl font-bold font-serif text-foreground">
              The Art of Plating
            </h2>
            <div className="h-0.5 w-20 bg-ring mx-auto" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {galleryImages.map((img, idx) => (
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
                  <span className="text-white text-xs font-semibold tracking-widest uppercase transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500 flex items-center gap-1.5">
                    <Eye className="w-3.5 h-3.5 text-ring" /> {img.alt || 'View Image'}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CHEF SPECIAL SECTION ─── */}
      <section id="chef-special" className="py-20 md:py-28 relative overflow-hidden bg-transparent border-t border-[#c9a84c]/10">
        <div className="max-w-6xl mx-auto px-5 md:px-8 relative z-10">
          <div className="text-center space-y-4 mb-16">
            <span className="text-ring font-bold uppercase tracking-[0.3em] text-xs flex items-center justify-center gap-2">
              <span className="h-px w-6 bg-ring/50" /> ROYAL RECOMMENDATION
            </span>
            <h2 className="text-[32px] leading-[1.1] md:text-5xl font-bold font-serif text-foreground">
              The Chef&apos;s Showpiece
            </h2>
            <div className="h-0.5 w-20 bg-ring mx-auto" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="space-y-6"
            >
              <span className="menu-chef-badge">Signature Selection</span>
              <h3 className="text-3xl font-heading text-foreground font-serif tracking-wide">Wagyu Kafta Kebab</h3>
              <p className="text-muted-foreground leading-relaxed font-light">
                Our crown jewel. Tender, marbled A5 Wagyu beef minced with fresh flat-leaf parsley, organic white onions, and ground green cardamom, grilled over open natural oak wood embers.
              </p>
              <p className="text-muted-foreground leading-relaxed font-light">
                Served over warm, house-baked Levant flatbread with grilled heirloom tomatoes, sumac-dusted onions, and a velvet garlic whip.
              </p>
              <div className="pt-4 flex items-center gap-6">
                <div>
                  <span className="text-ring font-bold text-2xl font-serif">$28</span>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest mt-1">Excluding taxes</p>
                </div>
                <Link href="/menu?openBook=true">
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    className="flex items-center justify-center bg-ring text-white dark:text-black font-bold uppercase tracking-wider text-[10px] h-12 px-6 rounded-xl shadow-md cursor-pointer"
                  >
                    Order Now
                  </motion.div>
                </Link>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="relative aspect-video rounded-2xl overflow-hidden shadow-2xl border border-border/40"
            >
              <Image
                src="https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=800"
                alt="Wagyu Kafta Kebab"
                fill
                className="object-cover hover:scale-105 transition-transform duration-700"
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── TESTIMONIALS SECTION ─── */}
      <section id="testimonials" className="py-20 md:py-28 relative overflow-hidden bg-transparent border-t border-[#c9a84c]/10">
        <div className="max-w-6xl mx-auto px-5 md:px-8 relative z-10">
          <div className="text-center space-y-4 mb-16">
            <span className="text-ring font-bold uppercase tracking-[0.3em] text-xs flex items-center justify-center gap-2">
              <span className="h-px w-6 bg-ring/50" /> CRITICS&apos; VOICES
            </span>
            <h2 className="text-[32px] leading-[1.1] md:text-5xl font-bold font-serif text-foreground">
              Culinary Commendations
            </h2>
            <div className="h-0.5 w-20 bg-ring mx-auto" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                quote: "VAYQAR is a sensory dialogue with history. The charcoal-grilled Wagyu kafta is culinary poetry that respects Lebanese roots while embracing modern luxury.",
                author: "Elena Rostova",
                role: "The Gastronomic Journal"
              },
              {
                quote: "The interactive digital menu book is visually beautiful, but the real star is the food. The Truffle Sayadieh is a masterclass in flavor balancing and plating.",
                author: "Marcus Vance",
                role: "Le Guide Michelin Editor"
              },
              {
                quote: "A breathtaking ambiance. Savoring their hummus while surrounded by gold-pressed copper details feels like a Beirut summer sunset in the heart of luxury.",
                author: "Sarah Al-Jamil",
                role: "Levant Dining Review"
              }
            ].map((t, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="bg-card/40 backdrop-blur-sm border border-border/40 p-8 rounded-2xl flex flex-col justify-between shadow-sm hover:border-[#c9a84c]/40 transition-all duration-300"
              >
                <div className="space-y-4">
                  <div className="flex gap-1 text-[#c9a84c]">
                    {[...Array(5)].map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}
                  </div>
                  <p className="text-muted-foreground italic text-sm leading-relaxed font-light">
                    &quot;{t.quote}&quot;
                  </p>
                </div>
                <div className="mt-8 pt-4 border-t border-border/20">
                  <h4 className="font-heading font-semibold text-foreground">{t.author}</h4>
                  <p className="text-[10px] text-ring uppercase tracking-widest mt-0.5">{t.role}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CONTACT SECTION ─── */}
      <section id="contact" className="py-20 md:py-28 relative overflow-hidden bg-transparent border-t border-[#c9a84c]/10">
        <div className="max-w-6xl mx-auto px-5 md:px-8 relative z-10 space-y-16 md:space-y-24">
          <div className="text-center space-y-4 max-w-3xl mx-auto">
            <span className="text-ring font-bold uppercase tracking-[0.3em] text-xs flex items-center justify-center gap-2">
              <span className="h-px w-6 bg-ring/50" /> GET IN TOUCH
            </span>
            <h2 className="text-[32px] leading-[1.1] md:text-5xl font-bold font-serif text-foreground">
              Contact VAYQAR
            </h2>
            <div className="h-0.5 w-20 bg-ring mx-auto" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="bg-card/40 backdrop-blur-sm border border-border/40 p-10 rounded-2xl flex flex-col items-center text-center space-y-4 shadow-sm hover:border-ring/50 transition-colors"
            >
              <div className="h-14 w-14 rounded-full bg-muted flex items-center justify-center">
                <MapPin className="h-6 w-6 text-ring" />
              </div>
              <h3 className="font-heading text-xl font-bold font-serif">Location</h3>
              <p className="text-muted-foreground text-sm leading-relaxed font-light">
                Premium District<br />
                Beirut, Lebanon
              </p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="bg-card/40 backdrop-blur-sm border border-border/40 p-10 rounded-2xl flex flex-col items-center text-center space-y-4 shadow-sm hover:border-ring/50 transition-colors"
            >
              <div className="h-14 w-14 rounded-full bg-muted flex items-center justify-center">
                <Phone className="h-6 w-6 text-ring" />
              </div>
              <h3 className="font-heading text-xl font-bold font-serif">Reservations</h3>
              <p className="text-muted-foreground text-sm leading-relaxed font-light">
                +961 71 000 000<br />
                Available via WhatsApp
              </p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="bg-card/40 backdrop-blur-sm border border-border/40 p-10 rounded-2xl flex flex-col items-center text-center space-y-4 shadow-sm hover:border-ring/50 transition-colors"
            >
              <div className="h-14 w-14 rounded-full bg-muted flex items-center justify-center">
                <Clock className="h-6 w-6 text-ring" />
              </div>
              <h3 className="font-heading text-xl font-bold font-serif">Opening Hours</h3>
              <p className="text-muted-foreground text-sm leading-relaxed font-light">
                Everyday<br />
                12:00 PM - 12:00 AM
              </p>
            </motion.div>
          </div>

          <div className="bg-muted/40 border border-border/40 rounded-3xl p-10 md:p-16 relative overflow-hidden backdrop-blur-sm">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5 pointer-events-none" />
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
                <h2 className="text-3xl md:text-5xl font-heading font-bold text-foreground leading-tight font-serif">
                  Bulk Orders for Your Special Occasions
                </h2>
                <p className="text-muted-foreground text-lg leading-relaxed font-light">
                  Elevate your private events, corporate gatherings, or family celebrations with the authentic taste of VAYQAR. We offer customized premium catering packages.
                </p>
                <a 
                  href={bulkOrderWhatsAppLink} 
                  target="_blank" 
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-3 bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold uppercase tracking-wider h-14 px-7 md:px-8 rounded-2xl transition-all shadow-lg hover:shadow-xl mt-4 cursor-pointer w-full sm:w-auto"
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
                <Image 
                  src="https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&q=80&w=1000" 
                  alt="VAYQAR Catering Spread" 
                  fill
                  className="object-cover hover:scale-105 transition-transform duration-700"
                />
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── LIGHTBOX MODAL FOR GALLERY ─── */}
      <AnimatePresence>
        {lightboxIndex !== null && galleryImages[lightboxIndex] && (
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
                setLightboxIndex(prev => prev !== null ? (prev - 1 + galleryImages.length) % galleryImages.length : null)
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
                src={galleryImages[lightboxIndex].image_url} 
                alt={galleryImages[lightboxIndex].alt || 'VAYQAR Culinary Experience'} 
                fill
                sizes="100vw"
                className="object-contain"
                priority
              />
            </motion.div>

            <button 
              onClick={(e) => {
                e.stopPropagation()
                setLightboxIndex(prev => prev !== null ? (prev + 1) % galleryImages.length : null)
              }}
              className="absolute right-4 md:right-8 text-white hover:text-ring transition-colors p-3 cursor-pointer z-50 bg-white/10 hover:bg-white/20 rounded-full"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-6 h-6">
                <path d="M9 5l7 7-7 7" />
              </svg>
            </button>

            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/80 text-xs md:text-sm font-sans tracking-widest text-center px-4 bg-black/60 py-2 rounded-full border border-white/10 backdrop-blur-sm">
              {lightboxIndex + 1} / {galleryImages.length} • {galleryImages[lightboxIndex].alt || 'VAYQAR Culinary Experience'}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}