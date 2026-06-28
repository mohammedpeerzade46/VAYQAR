"use client"

import { useState, useEffect, useRef, useMemo } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { Navbar } from '@/components/navbar'
import { ReservationDialog } from '@/components/reservation-dialog'
import { useCartStore } from '@/lib/cart-store'
import { toast, Toaster } from 'sonner'
import { useTheme } from 'next-themes'
import { 
  Sparkles, 
  ChevronLeft, 
  ChevronRight, 
  ShoppingBag, 
  ArrowLeft, 
  Flame, 
  Star,
  Info,
  Layers,
  Heart,
  Maximize2,
  Eye
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

// Global reference for animation promises (bypasses ESLint react-hooks/refs false positives)
let globalResolveAnimation: (() => void) | null = null;

// Fallback dynamic database items
const FALLBACK_CATEGORIES = [
  { id: 'cat-1', name: 'Cold & Hot Mezza', slug: 'mezza' },
  { id: 'cat-2', name: 'Premium Grills', slug: 'grills' },
  { id: 'cat-3', name: 'Signature Mains', slug: 'mains' },
  { id: 'cat-4', name: 'Levant Desserts', slug: 'desserts' }
]

const FALLBACK_ITEMS = [
  {
    id: 'item-1',
    category_id: 'cat-1',
    name: 'Artisanal Smoked Hummus',
    description: 'Creamy organic chickpeas whipped with premium tahini, organic green olive oil, smoked paprika, and micro herbs. Served with wood-fired bread.',
    price: 14.00,
    image_url: 'https://images.unsplash.com/photo-1547058886-af77992d478c?auto=format&fit=crop&q=80&w=800',
    availability: true
  },
  {
    id: 'item-2',
    category_id: 'cat-1',
    name: 'Heirloom Tabbouleh Rose',
    description: 'Finely chopped Italian parsley, heirloom ruby cherry tomatoes, organic mint, burghul, fresh lime juice, and a delicate splash of pure rosewater extract.',
    price: 16.50,
    image_url: 'https://images.unsplash.com/photo-1608897013039-887f21d8c804?auto=format&fit=crop&q=80&w=800',
    availability: true
  },
  {
    id: 'item-3',
    category_id: 'cat-2',
    name: 'Wagyu Kafta Kebab',
    description: 'Charcoal-grilled Wagyu beef infused with fine vayqar, chopped parsley, organic onions, and Levant spices. Presented on sumac-onion thin bread.',
    price: 38.00,
    image_url: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=800',
    availability: true
  },
  {
    id: 'item-4',
    category_id: 'cat-2',
    name: 'Lollipop Lamb Chops',
    description: 'Perfectly marinated Australian lamb chops with fresh rosemary, wild mountain thyme, garlic cloves, and extra virgin olive oil, charred over natural oak coals.',
    price: 42.00,
    image_url: 'https://images.unsplash.com/photo-1603048588665-791ca8aea617?auto=format&fit=crop&q=80&w=800',
    availability: true
  },
  {
    id: 'item-5',
    category_id: 'cat-3',
    name: 'Truffle Sayadieh',
    description: 'Black sea bass served over aromatic spiced wild rice, drizzled with luxurious truffle-infused tahini tarator sauce and toasted pine nuts.',
    price: 46.00,
    image_url: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&q=80&w=800',
    availability: true
  },
  {
    id: 'item-6',
    category_id: 'cat-4',
    name: 'Pistachio Knafeh Nest',
    description: 'Warm, crispy sweet cheese pastry soaked in aromatic orange blossom honey syrup, encrusted with brilliant premium green Aleppo pistachios.',
    price: 18.00,
    image_url: 'https://images.unsplash.com/photo-1519676867240-f03562e64548?auto=format&fit=crop&q=80&w=800',
    availability: true
  }
]

interface BookPageData {
  type: 'intro' | 'category_intro' | 'items' | 'back_cover' | 'table_of_contents';
  title?: string;
  subtitle?: string;
  description?: string;
  categoryId?: string;
  categoryName?: string;
  items?: any[];
  pageNum: number;
  image_url?: string;
  layout_style?: string;
}

// Helper description generator
const getCategoryDescription = (slug: string) => {
  switch (slug) {
    case 'mezza':
      return 'Cold and hot Levant delicacies whipped with cold-pressed green olive oils, mountain herbs, and premium tahini. Designed to share, evoking traditional Levant gatherings.'
    case 'grills':
      return 'Fine prime cuts of meat marinated in Levant sumac-spiced blends, then masterfully charred over natural oak coals to seal rich premium textures and robust smoky flavor.'
    case 'mains':
      return 'Lavish Levantine signature feasts prepared with aromatic cardamom rice, wild pine nuts, and rich saffron-tahini slow reductions. The culmination of Levant culinary art.'
    case 'desserts':
      return 'Crispy layered Levant knafeh and warm pistachio pastries sweetened with orange blossom glaze and lavender mist, delivering a delicate, fragrant floral finish.'
    default:
      return 'Exquisite Levantine creations handcrafted with traditional techniques and organic spices.'
  }
}

interface MenuClientProps {
  initialCategories: any[]
  initialMenuItems: any[]
  initialCustomPages: any[]
}

export default function MenuClient({
  initialCategories,
  initialMenuItems,
  initialCustomPages
}: MenuClientProps) {
  const categories = initialCategories
  const menuItems = initialMenuItems

  // Navigation  // Cart & UI States
  const setIsCartOpen = useCartStore((state) => state.setIsOpen)
  const addItem = useCartStore((state) => state.addItem)
  const [isReservationOpen, setIsReservationOpen] = useState(false)
  
  // Book turning state
  const [isOpened, setIsOpened] = useState(false)
  const [currentSpread, setCurrentSpread] = useState(0) // desktop spread index
  const [currentMobilePage, setCurrentMobilePage] = useState(0) // mobile index
  const bookPages = useMemo(() => {
    const finalCats = categories
    const finalItems = menuItems
    let finalCustomPages = initialCustomPages

    if (finalCustomPages.length === 0) {
      finalCustomPages = [
        {
          id: 'default-1',
          title: 'The Art of Vayqar',
          subtitle: 'A Culinary Odyssey of the Levant',
          description: 'In the heart of the Levant, culinary heritage is not merely written; it is felt. Our journey begins with hand-harvested wild thyme, crushed sumac berries, and golden oil pressed from ancient olive groves. Each aroma holds a memory, and every bite carries the centuries-old story of our ancestors.',
          type: 'intro',
          page_order: 1
        },
        {
          id: 'default-2',
          title: 'Purity in Every Grain',
          subtitle: 'Sourcing the Sacred Ingredients',
          description: 'We believe that luxury lies in purity. From the vibrant red Aleppo peppers dried under the desert sun to the cold-pressed olives from the mountains of Lebanon, we source our ingredients directly from family-owned estates. No shortcuts, no compromise—only the raw, authentic taste of Levant history.',
          type: 'intro',
          page_order: 2
        },
        {
          id: 'default-3',
          title: 'A Legacy Concluded',
          subtitle: 'Until We Meet Again',
          description: 'As the evening winds down and the wood fire turns to embers, we thank you for sharing our table. The Levant kitchen is one of eternal hospitality, where every guest is family and every departure is merely a promise of return. May your path be filled with peace, flavor, and warmth.',
          type: 'back_cover',
          page_order: 3
        }
      ]
    }

    const introPages = finalCustomPages
      .filter((p: any) => p.type === 'intro' || p.type === 'mandi')
      .sort((a: any, b: any) => a.page_order - b.page_order)
      
    const backCoverPages = finalCustomPages
      .filter((p: any) => p.type === 'back_cover')
      .sort((a: any, b: any) => a.page_order - b.page_order)

    if (backCoverPages.length === 0) {
      backCoverPages.push({
        title: 'VAYQAR',
        subtitle: 'Until We Meet Again',
        description: 'We welcome you to experience these fine Levant dishes charred over oak coals inside our warm luxury dining lounge.',
        type: 'back_cover',
        page_order: 99
      })
    }

    const pages: BookPageData[] = []

    if (introPages.length > 0) {
      const firstIntro = introPages[0]
      pages.push({
        type: 'intro',
        title: firstIntro.title,
        subtitle: firstIntro.subtitle || undefined,
        description: firstIntro.description,
        image_url: firstIntro.image_url || undefined,
        layout_style: firstIntro.layout_style || undefined,
        pageNum: 0
      })
    } else {
      pages.push({
        type: 'intro',
        title: 'The Art of Vayqar',
        subtitle: 'A Culinary Odyssey of the Levant',
        description: 'In the heart of the Levant, culinary heritage is not merely written; it is felt. Our journey begins with hand-harvested wild thyme, crushed sumac berries, and golden oil pressed from ancient olive groves.',
        pageNum: 0
      })
    }

    pages.push({
      type: 'table_of_contents',
      title: 'Culinary Chapters',
      subtitle: 'Table of Contents',
      description: 'Explore our curated Levant selections by category',
      pageNum: 0
    })

    for (let i = 1; i < introPages.length; i++) {
      pages.push({
        type: 'intro',
        title: introPages[i].title,
        subtitle: introPages[i].subtitle || undefined,
        description: introPages[i].description,
        image_url: introPages[i].image_url || undefined,
        layout_style: introPages[i].layout_style || undefined,
        pageNum: 0
      })
    }

    const userDefinedItemsPages = finalCustomPages.filter((p: any) => p.type === 'items')

    if (userDefinedItemsPages.length > 0) {
      const middlePages = finalCustomPages
        .filter((p: any) => p.type === 'items' || p.type === 'category_intro')
        .sort((a: any, b: any) => a.page_order - b.page_order)

      middlePages.forEach((page: any) => {
        if (page.type === 'category_intro') {
          pages.push({
            type: 'category_intro',
            title: page.title,
            description: page.description,
            categoryId: page.category_id || undefined,
            pageNum: 0
          })
        } else if (page.type === 'items') {
          let pageItems = finalItems.filter((dish: any) => dish.page_id === page.id)
          
          if (pageItems.length === 0 && page.category_id) {
            pageItems = finalItems.filter((dish: any) => dish.category_id === page.category_id && !dish.page_id)
          }

          pages.push({
            type: 'items',
            categoryName: page.title || finalCats.find((c: any) => c.id === page.category_id)?.name || 'Signature Offerings',
            items: pageItems,
            categoryId: page.category_id || undefined,
            pageNum: 0
          })
        }
      })
    } else {
      finalCats.forEach((cat: any) => {
        pages.push({
          type: 'category_intro',
          title: cat.name,
          description: getCategoryDescription(cat.slug),
          categoryId: cat.id,
          pageNum: 0
        })

        const catDishes = finalItems.filter((dish: any) => dish.category_id === cat.id)

        const chunkSize = 10
        for (let i = 0; i < catDishes.length; i += chunkSize) {
          const chunk = catDishes.slice(i, i + chunkSize)
          pages.push({
            type: 'items',
            categoryName: cat.name,
            items: chunk,
            categoryId: cat.id,
            pageNum: 0
          })
        }
      })
    }

    backCoverPages.forEach((p: any) => {
      pages.push({
        type: 'back_cover',
        title: p.title,
        subtitle: p.subtitle || undefined,
        description: p.description,
        pageNum: 0
      })
    })

    if (pages.length % 2 !== 0) {
      const insertIndex = pages.length - backCoverPages.length
      pages.splice(insertIndex, 0, {
        type: 'intro',
        title: 'Our Philosophy',
        subtitle: 'Crafted with Passion',
        description: 'Linger over rich Levant heritage, hand-selected seasonal ingredients, and culinary secrets passed down through generations. Crafted with love, served with absolute purity.',
        pageNum: 0
      })
    }

    pages.forEach((p, idx) => {
      p.pageNum = idx + 1
    })

    return pages
  }, [categories, menuItems, initialCustomPages])


  const [isTurning, setIsTurning] = useState(false)
  const [turnDirection, setTurnDirection] = useState<'next' | 'prev' | null>(null)
  const [targetSpread, setTargetSpread] = useState(0) // target page during animation

  // Selection Detail Modal state
  const [selectedDish, setSelectedDish] = useState<any | null>(null)
  
  // Theme state
  const { resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  
  useEffect(() => {
    setMounted(true)
  }, [])
  
  // Theme inversion: light luxury menu on dark site, dark luxury menu on light site
  const isMenuLight = mounted ? resolvedTheme === 'dark' : false

  // 3D Cover tilt state
  const [tilt, setTilt] = useState({ x: 0, y: 0 })

  // Veg/Non-Veg dynamic client-side classification
  const isVegDish = (name: string, desc: string) => {
    const keywords = ['wagyu', 'lamb', 'kebab', 'kafta', 'bass', 'chicken', 'beef', 'chop', 'fish', 'meat', 'seafood']
    const text = (name + ' ' + (desc || '')).toLowerCase()
    return !keywords.some((word) => text.includes(word))
  }

  // Chef recommendation classification
  const isChefSpecial = (name: string, price: number) => {
    const specialKeywords = ['wagyu', 'lamb', 'truffle', 'artisanal', 'pistachio']
    const text = name.toLowerCase()
    return price > 30 || specialKeywords.some((word) => text.includes(word))
  }

  // Handle addition to shopping cart
  const handleAddToCart = (item: any) => {
    addItem({
      id: item.id,
      name: item.name,
      price: item.price,
      image_url: item.image_url,
      notes: ''
    })
    toast.success(`${item.name} added to your Cart`, {
      action: {
        label: 'View Cart',
        onClick: () => setIsCartOpen(true)
      }
    })
  }

  // Cover 3D Mouse Tilt
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left - rect.width / 2
    const y = e.clientY - rect.top - rect.height / 2
    setTilt({
      x: -(y / (rect.height / 2)) * 12,
      y: (x / (rect.width / 2)) * 12
    })
  }

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 })
  }

  // Calculate spreads
  const totalSpreads = Math.ceil(bookPages.length / 2)

  // Unified 3D Page Turn Interceptor
  const handlePageTurn = (target: number) => {
    if (isTurning || target === currentSpread || target === targetSpread) return
    
    const direction = target > currentSpread ? 'next' : 'prev'
    setTurnDirection(direction)
    setTargetSpread(target)
    setIsTurning(true)

    // Failsafe in case browser throttles or drops onAnimationComplete
    setTimeout(() => {
      setIsTurning((prev) => {
        if (prev) {
          setCurrentSpread(target)
          setTurnDirection(null)
          setTargetSpread(0)
          return false
        }
        return prev
      })
    }, 1500)
  }

  // Realistic Cinematic Sequential Page-by-Page Turns
  const animateToSpread = async (target: number) => {
    if (isTurning) return;
    let startSpread = currentSpread;
    if (startSpread === 0) {
      setIsOpened(true);
      setCurrentSpread(1);
      startSpread = 1;
      await new Promise<void>((resolve) => setTimeout(resolve, 300));
    }
    if (target === startSpread) return;
    
    const step = target > startSpread ? 1 : -1;
    let nextSpread = startSpread;
    
    while (nextSpread !== target) {
      nextSpread += step;
      await new Promise<void>((resolve) => {
        globalResolveAnimation = resolve;
        setTurnDirection(step > 0 ? 'next' : 'prev');
        setTargetSpread(nextSpread);
        setIsTurning(true);

        // Failsafe in case browser throttles or drops onAnimationComplete
        setTimeout(() => {
          setIsTurning((prev) => {
            if (prev) {
              setCurrentSpread(nextSpread)
              setTurnDirection(null)
              setTargetSpread(0)
              if (globalResolveAnimation) {
                globalResolveAnimation()
                globalResolveAnimation = null
              }
              return false
            }
            return prev
          })
        }, 1500)
      });
      
      if (nextSpread !== target) {
        await new Promise((resolve) => setTimeout(resolve, 80)); // brief pause between rapid sequence turns
      }
    }
  };

  const animateToMobilePage = async (targetPage: number) => {
    if (isTurning) return;
    let startPage = currentMobilePage;
    if (startPage === 0) {
      setCurrentMobilePage(1);
      startPage = 1;
      await new Promise<void>((resolve) => setTimeout(resolve, 200));
    }
    if (targetPage === startPage) return;
    const step = targetPage > startPage ? 1 : -1;
    let nextPage = startPage;

    while (nextPage !== targetPage) {
      nextPage += step;
      setIsTurning(true);
      await new Promise<void>((resolve) => {
        setCurrentMobilePage(nextPage);
        setTimeout(() => {
          setIsTurning(false);
          resolve();
        }, 300); // Mobile uses fast opacity fade
      });
      
      if (nextPage !== targetPage) {
        await new Promise((resolve) => setTimeout(resolve, 50));
      }
    }
  };

  // Dynamic Sequential Category Flip Action
  const handleCategoryClick = (categoryId: string) => {
    const targetIdx = bookPages.findIndex(p => p.categoryId === categoryId);
    if (targetIdx === -1) return;

    if (window.innerWidth >= 768) {
      const spreadIdx = Math.floor(targetIdx / 2) + 1;
      animateToSpread(spreadIdx);
    } else {
      animateToMobilePage(targetIdx + 1);
    }
  };

  const hasInitializedUrlRef = useRef(false)

  // Handle auto-scroll / auto-flip from landing page click ONCE on mount
  useEffect(() => {
    if (bookPages.length === 0 || hasInitializedUrlRef.current) return
    hasInitializedUrlRef.current = true

    const searchStr = typeof window !== 'undefined' ? window.location.href.split('?')[1] || '' : ''
    const params = new URLSearchParams(searchStr)
    const targetItem = params.get('item')
    const targetCategory = params.get('category')
    const autoOpenBook = params.get('openBook')

    if (targetItem) {
      // Find the page index that contains this item
      const pageIndex = bookPages.findIndex(p => p.type === 'items' && p.items?.some(i => i.id === targetItem))
      if (pageIndex !== -1) {
        const targetSpread = Math.floor(pageIndex / 2) + 1
        const targetMobilePage = pageIndex + 1
        
        setTimeout(() => {
          setIsOpened(true)
          if (window.innerWidth >= 768) {
            animateToSpread(targetSpread)
          } else {
            animateToMobilePage(targetMobilePage)
          }
          
          const dishObj = menuItems.find(i => i.id === targetItem)
          if (dishObj) {
            setSelectedDish(dishObj)
          }
        }, 1000)
      }
    } else if (targetCategory) {
      setTimeout(() => {
        setIsOpened(true)
        handleCategoryClick(targetCategory)
      }, 1000)
    } else if (autoOpenBook === 'true') {
      setTimeout(() => {
        setIsOpened(true)
        if (window.innerWidth >= 768) {
          setCurrentSpread(1)
        } else {
          setCurrentMobilePage(1)
        }
      }, 800)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookPages, menuItems])

  // Navigation handlers
  const goToNextSpread = () => {
    if (isTurning) return
    if (currentSpread < totalSpreads) {
      handlePageTurn(currentSpread + 1)
    }
  }

  // Navigation handlers
  const goToPrevSpread = () => {
    if (isTurning) return
    if (currentSpread > 1) {
      handlePageTurn(currentSpread - 1)
    }
  }

  const openBook = () => {
    setIsOpened(true)
    setCurrentSpread(1)
  }

  const closeBook = () => {
    setIsOpened(false)
    setCurrentSpread(0)
  }

  // Helper render components for left and right pages
  const renderLeftPage = (pageData: BookPageData | undefined) => {
    const paperCls = isMenuLight
      ? 'menu-paper-light-left border-r border-[#D4BF8A]/30'
      : 'menu-paper-dark-left border-r border-[#2D2820]/60'
    const shadowCls = isMenuLight
      ? 'shadow-[inset_-16px_0_32px_rgba(139,110,66,0.06),inset_0_0_60px_rgba(250,245,235,0.1)]'
      : 'shadow-[inset_-16px_0_32px_rgba(0,0,0,0.3),inset_0_0_60px_rgba(15,10,5,0.2)]'
    const footerBorderCls = isMenuLight ? 'border-[#C6A15B]/22' : 'border-[#C6A15B]/10'
    const footerTextCls   = isMenuLight ? 'text-[#8A7256]' : 'text-[#8A7055]'
    const ornamentCls     = isMenuLight ? 'text-[#C6A15B]/30' : 'text-[#C6A15B]/20'
    const btnCls          = isMenuLight
      ? 'bg-[#2A2118] text-[#C6A15B] border border-[#C6A15B]/40 hover:bg-[#C6A15B] hover:text-[#2A2118]'
      : 'bg-transparent text-[#C6A15B] border border-[#C6A15B]/30 hover:bg-[#C6A15B]/15'
    const brandCls        = isMenuLight ? 'text-[#C6A15B]/35' : 'text-[#C6A15B]/22'
    return (
      <div className={`w-full h-full ${paperCls} ${shadowCls} relative flex flex-col justify-between pt-6 px-9 pb-3 select-none menu-font-body`}>
        {/* Ornamental bracket corners — top-left */}
        <div className="absolute top-[9px] left-[9px] w-3.5 h-px bg-[#C6A15B]/25 pointer-events-none" />
        <div className="absolute top-[9px] left-[9px] w-px h-3.5 bg-[#C6A15B]/25 pointer-events-none" />
        {/* Ornamental bracket corners — bottom-left */}
        <div className="absolute bottom-[9px] left-[9px] w-3.5 h-px bg-[#C6A15B]/25 pointer-events-none" />
        <div className="absolute bottom-[9px] left-[9px] w-px h-3.5 bg-[#C6A15B]/25 pointer-events-none" />
        {/* Fleur-de-lis ornament */}
        <div className={`absolute top-3 left-[18px] text-xs menu-font-heading ${ornamentCls}`}>⚜</div>
        <div className={`absolute bottom-3 left-[18px] text-xs menu-font-heading ${ornamentCls}`}>⚜</div>

        {/* Page content renderer */}
        {renderPageContent(pageData, 'left', setSelectedDish, handleCategoryClick, categories, bookPages, isMenuLight)}

        {/* Page Footer */}
        <div className={`flex justify-between items-center text-[8.5px] tracking-wider font-medium border-t ${footerBorderCls} pt-2 mt-2 z-10 ${footerTextCls} menu-font-body`}>
          {currentSpread > 1 ? (
            <button
              onClick={goToPrevSpread}
              disabled={isTurning}
              className={`flex items-center gap-1 px-2.5 py-[3px] rounded-sm text-[8px] font-semibold uppercase tracking-[0.18em] active:scale-[0.96] transition-all duration-200 cursor-pointer disabled:opacity-25 disabled:cursor-not-allowed ${btnCls}`}
            >
              <span className="text-[10px]">‹</span> Prev
            </button>
          ) : (
            <span className={`text-[8px] tracking-widest menu-font-heading italic ${brandCls}`}>Vayqar Levant</span>
          )}
          <span className={`text-[8.5px] font-medium menu-font-heading ${footerTextCls}`}>Page {pageData?.pageNum || ''}</span>
        </div>
      </div>
    )
  }

  const renderRightPage = (pageData: BookPageData | undefined) => {
    const paperCls = isMenuLight
      ? 'menu-paper-light-right'
      : 'menu-paper-dark-right'
    const shadowCls = isMenuLight
      ? 'shadow-[inset_16px_0_32px_rgba(139,110,66,0.06),inset_0_0_60px_rgba(250,245,235,0.1)]'
      : 'shadow-[inset_16px_0_32px_rgba(0,0,0,0.3),inset_0_0_60px_rgba(15,10,5,0.2)]'
    const footerBorderCls = isMenuLight ? 'border-[#C6A15B]/22' : 'border-[#C6A15B]/10'
    const footerTextCls   = isMenuLight ? 'text-[#8A7256]' : 'text-[#8A7055]'
    const ornamentCls     = isMenuLight ? 'text-[#C6A15B]/30' : 'text-[#C6A15B]/20'
    const btnCls          = isMenuLight
      ? 'bg-[#2A2118] text-[#C6A15B] border border-[#C6A15B]/40 hover:bg-[#C6A15B] hover:text-[#2A2118]'
      : 'bg-transparent text-[#C6A15B] border border-[#C6A15B]/30 hover:bg-[#C6A15B]/15'
    const brandCls        = isMenuLight ? 'text-[#C6A15B]/35' : 'text-[#C6A15B]/22'
    return (
      <div className={`w-full h-full ${paperCls} ${shadowCls} relative flex flex-col justify-between pt-6 px-9 pb-3 select-none menu-font-body`}>
        {/* Ornamental bracket corners — top-right */}
        <div className="absolute top-[9px] right-[9px] w-3.5 h-px bg-[#C6A15B]/25 pointer-events-none" />
        <div className="absolute top-[9px] right-[9px] w-px h-3.5 bg-[#C6A15B]/25 pointer-events-none" />
        {/* Ornamental bracket corners — bottom-right */}
        <div className="absolute bottom-[9px] right-[9px] w-3.5 h-px bg-[#C6A15B]/25 pointer-events-none" />
        <div className="absolute bottom-[9px] right-[9px] w-px h-3.5 bg-[#C6A15B]/25 pointer-events-none" />
        {/* Fleur-de-lis ornament */}
        <div className={`absolute top-3 right-[18px] text-xs menu-font-heading ${ornamentCls}`}>⚜</div>
        <div className={`absolute bottom-3 right-[18px] text-xs menu-font-heading ${ornamentCls}`}>⚜</div>

        {/* Page content renderer */}
        {renderPageContent(pageData, 'right', setSelectedDish, handleCategoryClick, categories, bookPages, isMenuLight)}

        {/* Page Footer */}
        <div className={`flex justify-between items-center text-[8.5px] tracking-wider font-medium border-t ${footerBorderCls} pt-2 mt-2 z-10 ${footerTextCls} menu-font-body`}>
          <span className={`text-[8.5px] font-medium menu-font-heading ${footerTextCls}`}>Page {pageData?.pageNum || ''}</span>
          {currentSpread < totalSpreads ? (
            <button
              onClick={goToNextSpread}
              disabled={isTurning}
              className={`flex items-center gap-1 px-2.5 py-[3px] rounded-sm text-[8px] font-semibold uppercase tracking-[0.18em] active:scale-[0.96] transition-all duration-200 cursor-pointer disabled:opacity-25 disabled:cursor-not-allowed ${btnCls}`}
            >
              Next <span className="text-[10px]">›</span>
            </button>
          ) : (
            <span className={`text-[8px] tracking-widest menu-font-heading italic ${brandCls}`}>Experience Levant</span>
          )}
        </div>
      </div>
    )
  }


  return (
    <div className="bg-background text-foreground min-h-screen font-sans antialiased relative overflow-x-hidden selection:bg-ring selection:text-black transition-colors duration-500">
      
      {/* Decorative ambient background glows */}
      <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-ring/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-ring/5 rounded-full blur-[120px] pointer-events-none" />
      <Toaster position="bottom-right" theme="dark" />
      
      {/* Navbar Integration */}
      <Navbar 
        onCartClick={() => setIsCartOpen(true)} 
        onReserveClick={() => setIsReservationOpen(true)} 
      />

      {/* Mobile Sticky Back Button */}
      <div className="md:hidden sticky top-[88px] z-30 px-4 flex justify-start w-full pt-safe">
        <Link 
          href="/#hero"
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-background/90 backdrop-blur-md border border-border/40 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground hover:text-foreground shadow-sm"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Home
        </Link>
      </div>

      {/* Booking Integrations */}
      <ReservationDialog isOpen={isReservationOpen} onClose={() => setIsReservationOpen(false)} />

      {/* Page Header */}
      <div className="pt-28 pb-6 px-6 text-center z-10 relative">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="inline-flex items-center gap-2 mb-2"
        >
          <span className="h-[1px] w-8 bg-ring/50"></span>
          <span className="text-xs uppercase tracking-[0.3em] font-semibold text-ring">The Interactive Menu</span>
          <span className="h-[1px] w-8 bg-ring/50"></span>
        </motion.div>
        <motion.h1
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.2 }}
          className="text-4xl md:text-5xl font-heading font-medium tracking-[0.1em] text-foreground mb-4 uppercase"
        >
          Menu of the Day
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.4 }}
          className="text-muted-foreground text-xs md:text-sm tracking-widest max-w-xl mx-auto italic font-sans"
        >
          Unfold our leather bound interactive menu book. Select dishes to reveal their stories, premium spices, and chefs recommendations.
        </motion.p>
      </div>

      {/* Main Experience Layout */}
      <div className="max-w-4xl mx-auto px-4 md:px-8 pb-20 relative flex flex-col items-center justify-center select-none">
        
        {/* Left/Center Area: The interactive digital book */}
        <div className="flex flex-col items-center justify-center min-h-[580px] w-full relative">
          
          {/* Active Spread Desktop Layout (>= 768px) */}
          <div className="hidden md:flex flex-col items-center w-full">
            <AnimatePresence mode="wait">
              {currentSpread === 0 ? (
                /* Closed Cover Spread */
                <motion.div
                  key="closed-book"
                  initial={{ opacity: 0, scale: 0.9, rotateY: 10 }}
                  animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                  exit={{ opacity: 0, scale: 0.9, rotateY: -10 }}
                  transition={{ type: "spring", stiffness: 200, damping: 25 }}
                  onClick={openBook}
                  style={{
                    transformStyle: 'preserve-3d'
                  }}
                  className={`w-[380px] h-[550px] rounded-r-2xl relative cursor-pointer group flex flex-col justify-between p-10 overflow-hidden border-y border-r
                    ${isMenuLight
                      ? 'menu-cover-light shadow-[6px_22px_60px_-10px_rgba(100,70,30,0.40),inset_0_1px_2px_rgba(255,255,255,0.55),inset_0_-1px_3px_rgba(139,110,66,0.18)] border-[#C6A15B]/35'
                      : 'menu-cover-dark shadow-[6px_30px_70px_-10px_rgba(0,0,0,0.9),inset_0_2px_4px_rgba(255,255,255,0.04),inset_0_-2px_4px_rgba(0,0,0,0.5)] border-[#2a2a2a]'
                    }`}
                >
                  {/* Texture overlay */}
                  {isMenuLight ? (
                    <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/linen.png')] opacity-[0.18] mix-blend-multiply pointer-events-none" />
                  ) : (
                    <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/leather.png')] opacity-35 mix-blend-overlay pointer-events-none" />
                  )}

                  {/* Book Spine */}
                  {isMenuLight ? (
                    <>
                      <div className="absolute left-0 top-0 bottom-0 w-10 bg-gradient-to-r from-[#C6A15B]/18 via-[#D4C9B5]/08 to-transparent border-r border-[#C6A15B]/12" />
                      <div className="absolute left-2.5 top-0 bottom-0 w-px bg-[#C6A15B]/10" />
                    </>
                  ) : (
                    <>
                      <div className="absolute left-0 top-0 bottom-0 w-12 bg-gradient-to-r from-black/90 via-[#222]/50 to-transparent border-r border-black/50" />
                      <div className="absolute left-3 top-0 bottom-0 w-px bg-white/5" />
                      <div className="absolute left-6 top-0 bottom-0 w-px bg-black/40" />
                    </>
                  )}

                  {/* Embossed inner borders */}
                  <div className={`absolute inset-6 border rounded-xl pointer-events-none ${isMenuLight ? 'border-[#C6A15B]/22' : 'border-[#C6A15B]/30'}`} />
                  <div className={`absolute inset-8 border rounded-lg pointer-events-none ${isMenuLight ? 'border-[#C6A15B]/10' : 'border-[#C6A15B]/10'}`} />

                  {/* Corner Ornaments */}
                  <div className={`absolute top-4 left-4 text-3xl menu-font-heading ${isMenuLight ? 'text-[#C6A15B]/45' : 'text-[#C6A15B]/65'}`}>⚜</div>
                  <div className={`absolute top-4 right-4 text-3xl menu-font-heading ${isMenuLight ? 'text-[#C6A15B]/45' : 'text-[#C6A15B]/65'}`}>⚜</div>
                  <div className={`absolute bottom-4 left-4 text-3xl menu-font-heading ${isMenuLight ? 'text-[#C6A15B]/45' : 'text-[#C6A15B]/65'}`}>⚜</div>
                  <div className={`absolute bottom-4 right-4 text-3xl menu-font-heading ${isMenuLight ? 'text-[#C6A15B]/45' : 'text-[#C6A15B]/65'}`}>⚜</div>

                  {/* Emblem diamond */}
                  <div className="flex justify-center z-10 mt-8">
                    <div className={`w-24 h-24 border flex items-center justify-center rounded-sm rotate-45 group-hover:scale-105 transition-all duration-500
                      ${isMenuLight
                        ? 'border-[#C6A15B]/45 bg-[rgba(198,161,91,0.08)] shadow-[inset_0_0_16px_rgba(198,161,91,0.1)]'
                        : 'border-[#C6A15B]/40 bg-black/40 shadow-[inset_0_0_20px_rgba(0,0,0,0.8)]'
                      }`}>
                      <div className={`w-20 h-20 border flex items-center justify-center ${isMenuLight ? 'border-[#C6A15B]/22' : 'border-[#C6A15B]/18'}`}>
                        <span className={`menu-font-heading text-4xl tracking-widest font-light select-none -rotate-45 ${isMenuLight ? 'text-[#2A2118]' : 'text-[#C6A15B]'}`}>Z</span>
                      </div>
                    </div>
                  </div>

                  {/* Center Text */}
                  <div className="text-center z-10 flex-1 flex flex-col justify-center mt-5">
                    <h2 className={`text-4xl menu-font-heading font-light tracking-[0.32em] uppercase ${isMenuLight ? 'text-[#2A2118]' : 'text-[#C6A15B]'}`}>
                      VAYQAR
                    </h2>
                    <div className={`mx-auto mt-4 mb-3 h-px w-16 ${isMenuLight ? 'bg-[#C6A15B]/38' : 'bg-[#C6A15B]/45'}`} />
                    <p className={`text-[10px] uppercase menu-font-body tracking-[0.45em] font-medium ${isMenuLight ? 'text-[#C6A15B]' : 'text-[#C6A15B]/80'}`}>
                      Fine Dining
                    </p>
                    <p className={`text-[8.5px] menu-font-heading italic tracking-wider mt-2 ${isMenuLight ? 'text-[#5A4A38]/50' : 'text-[#C6A15B]/38'}`}>
                      Levant Culinary Heritage
                    </p>
                  </div>

                  {/* Open Button */}
                  <div className="text-center z-10 pb-4">
                    <button className={`border px-8 py-2.5 rounded-full text-[10px] font-semibold uppercase tracking-[0.3em] transition-all duration-300 menu-font-body
                      ${isMenuLight
                        ? 'border-[#C6A15B]/45 text-[#2A2118] group-hover:bg-[rgba(198,161,91,0.12)] group-hover:border-[#C6A15B]/65'
                        : 'border-[#C6A15B]/40 text-[#C6A15B] group-hover:bg-[rgba(198,161,91,0.08)] group-hover:border-[#C6A15B]/65'
                      }`}>
                      Open Menu
                    </button>
                    <p className={`text-[8.5px] uppercase tracking-widest mt-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 menu-font-heading italic
                      ${isMenuLight ? 'text-[#5A4A38]/45' : 'text-[#C6A15B]/45'}`}>
                      Click to Unfold
                    </p>
                  </div>

                  {/* Ambient Hover Glow */}
                  <div className={`absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-700
                    ${isMenuLight
                      ? 'bg-gradient-to-tr from-transparent via-[rgba(198,161,91,0.06)] to-[rgba(245,239,230,0.18)]'
                      : 'bg-gradient-to-tr from-transparent via-[rgba(198,161,91,0.08)] to-transparent'
                    }`} />
                </motion.div>
              ) : (
                /* Opened Book double parchment layout */
                <motion.div
                  key="opened-book"
                  initial={{ opacity: 0, scale: 0.98, rotateX: 10 }}
                  animate={{ opacity: 1, scale: 1, rotateX: 0 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.5 }}
                  className="flex flex-col w-full max-w-5xl items-center"
                >
                  <div className="w-full flex items-center justify-between gap-4 mb-4">
                    {/* Return Cover action */}
                    <button
                      onClick={closeBook}
                      className="text-[10px] uppercase tracking-widest text-[#C6A15B]/80 hover:text-[#C6A15B] flex items-center gap-1.5 transition-colors cursor-pointer bg-[rgba(198,161,91,0.05)] border border-[#C6A15B]/15 px-3.5 py-1.5 rounded-full menu-font-body"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" /> Close Cover
                    </button>
                    
                    <span className="text-[10.5px] uppercase tracking-[0.25em] font-semibold text-[#C6A15B]/65 menu-font-body">
                      Spread {currentSpread} of {totalSpreads}
                    </span>
                  </div>

                  {/* Open Book Mockup */}
                  <div className={`relative w-full aspect-[1.48/1] min-h-[520px] rounded-2xl p-4 flex items-center justify-center border transition-all duration-500
                    ${isMenuLight
                      ? 'bg-gradient-to-br from-[#1E1611] via-[#0F0A07] to-[#140E0B] shadow-[0_40px_90px_-20px_rgba(100,70,30,0.35)] border-[#C6A15B]/20'
                      : 'bg-gradient-to-br from-[#120e0b] via-[#080605] to-[#0d0a08] shadow-[0_40px_90px_-20px_rgba(0,0,0,0.98)] border-[#C6A15B]/10'
                    }`}>
                    <div 
                      className={`w-full h-full flex rounded-xl relative ${
                        isTurning ? 'overflow-visible' : 'overflow-hidden'
                      }`}
                      style={{
                        perspective: '2000px',
                        transformStyle: 'preserve-3d'
                      }}
                    >
                      {!isTurning ? (
                        <>
                          {/* Left Page (Parchment Paper) */}
                          <div className="w-1/2 h-full">
                            {renderLeftPage(bookPages[2 * (currentSpread - 1)])}
                          </div>

                          {/* Right Page (Parchment Paper) */}
                          <div className="w-1/2 h-full">
                            {renderRightPage(bookPages[2 * (currentSpread - 1) + 1])}
                          </div>
                        </>
                      ) : (
                        <>
                          {/* Static Underneath Revealed Pages */}
                          {(() => {
                            const isNext = turnDirection === 'next'
                            
                            // Left page stays unchanged during NEXT turn, but reveals target during PREV turn.
                            const leftUnderPage = isNext 
                              ? bookPages[2 * (currentSpread - 1)] 
                              : bookPages[2 * (targetSpread - 1)]

                            // Right page reveals target during NEXT turn, but stays unchanged during PREV turn.
                            const rightUnderPage = isNext 
                              ? bookPages[2 * (targetSpread - 1) + 1] 
                              : bookPages[2 * (currentSpread - 1) + 1]

                            const frontPage = isNext 
                              ? bookPages[2 * (currentSpread - 1) + 1] 
                              : bookPages[2 * (currentSpread - 1)]

                            const backPage = isNext 
                              ? bookPages[2 * (targetSpread - 1)] 
                              : bookPages[2 * (targetSpread - 1) + 1]

                            return (
                              <>
                                {/* Left Underneath Page */}
                                <div className="w-1/2 h-full">
                                  {renderLeftPage(leftUnderPage)}
                                </div>

                                {/* Right Underneath Page */}
                                <div className="w-1/2 h-full">
                                  {renderRightPage(rightUnderPage)}
                                </div>

                                {/* Dynamic Casting Shadow Overlay on the receiving page side */}
                                {isNext ? (
                                  <motion.div
                                    initial={{ opacity: 0, scaleX: 0 }}
                                    animate={{ opacity: [0, 0.25, 0], scaleX: [0, 1, 0] }}
                                    transition={{ duration: 0.8, ease: "easeInOut" }}
                                    style={{ originX: 0 }}
                                    className="absolute left-0 top-0 w-1/2 h-full bg-gradient-to-r from-black/40 to-transparent pointer-events-none z-20"
                                  />
                                ) : (
                                  <motion.div
                                    initial={{ opacity: 0, scaleX: 0 }}
                                    animate={{ opacity: [0, 0.25, 0], scaleX: [0, 1, 0] }}
                                    transition={{ duration: 0.8, ease: "easeInOut" }}
                                    style={{ originX: 1 }}
                                    className="absolute right-0 top-0 w-1/2 h-full bg-gradient-to-l from-black/40 to-transparent pointer-events-none z-20"
                                  />
                                )}

                                {/* 3D Flipping Page Overlay Sheet */}
                                <motion.div
                                  key={`${currentSpread}-to-${targetSpread}`}
                                  initial={{ rotateY: 0, z: 0, rotateZ: 0 }}
                                  animate={{ 
                                    rotateY: isNext ? -180 : 180
                                  }}
                                  transition={{ duration: 1.2, ease: [0.25, 0.1, 0.25, 1.0] }}
                                  onAnimationComplete={() => {
                                    setCurrentSpread(targetSpread);
                                    setIsTurning(false);
                                    setTurnDirection(null);
                                    setTargetSpread(0);
                                    if (globalResolveAnimation) {
                                      globalResolveAnimation();
                                      globalResolveAnimation = null;
                                    }
                                  }}
                                  style={{
                                    transformStyle: 'preserve-3d',
                                    originX: isNext ? 0 : 1,
                                    perspective: '2000px',
                                  }}
                                  className={`w-1/2 h-full absolute top-0 ${
                                    isNext ? 'left-1/2' : 'left-0'
                                  } z-30 pointer-events-none`}
                                >
                                  {/* Front Face (faces user when sheet is flat on its initial side) */}
                                  <div 
                                    style={{ 
                                      backfaceVisibility: 'hidden', 
                                      WebkitBackfaceVisibility: 'hidden',
                                      transformStyle: 'preserve-3d',
                                      position: 'absolute',
                                      top: 0,
                                      left: 0,
                                      width: '100%',
                                      height: '100%',
                                    }}
                                  >
                                    {isNext ? renderRightPage(frontPage) : renderLeftPage(frontPage)}
                                    {/* 3D shading sheet overlay to darken page as it lifts */}
                                    <motion.div
                                      initial={{ opacity: 0 }}
                                      animate={{ opacity: [0, 0.15, 0] }}
                                      transition={{ duration: 0.8, ease: "easeInOut" }}
                                      className="absolute inset-0 bg-black pointer-events-none z-10"
                                    />
                                  </div>

                                  {/* Back Face (faces user after turning) */}
                                  <div 
                                    style={{ 
                                      backfaceVisibility: 'hidden', 
                                      WebkitBackfaceVisibility: 'hidden',
                                      transformStyle: 'preserve-3d',
                                      transform: 'rotateY(180deg)',
                                      position: 'absolute',
                                      top: 0,
                                      left: 0,
                                      width: '100%',
                                      height: '100%',
                                    }}
                                  >
                                    {isNext ? renderLeftPage(backPage) : renderRightPage(backPage)}
                                    {/* 3D shading sheet overlay that fades out as page settles */}
                                    <motion.div
                                      initial={{ opacity: 0.15 }}
                                      animate={{ opacity: [0.15, 0] }}
                                      transition={{ duration: 0.8, ease: "easeInOut" }}
                                      className="absolute inset-0 bg-black pointer-events-none z-10"
                                    />
                                  </div>
                                </motion.div>
                              </>
                            )
                          })()}
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-6 mt-6">
                    <button
                      onClick={goToPrevSpread}
                      disabled={currentSpread === 1}
                      className="w-10 h-10 rounded-full border border-[#C6A15B]/30 bg-black/40 flex items-center justify-center text-[#C6A15B] hover:bg-[#C6A15B]/15 transition-all duration-300 disabled:opacity-20 cursor-pointer"
                    >
                      <ChevronLeft className="w-6 h-6" />
                    </button>
                    
                    <div className="flex gap-2">
                      {Array.from({ length: totalSpreads }).map((_, i) => (
                        <button
                          key={i}
                          disabled={isTurning}
                          onClick={() => {
                            if (isTurning) return
                            handlePageTurn(i + 1)
                          }}
                          className={`h-1.5 rounded-full transition-all duration-300 ${
                            isTurning ? 'cursor-not-allowed' : 'cursor-pointer'
                          } ${
                            currentSpread === i + 1 ? 'w-6 bg-[#C6A15B]' : 'w-1.5 bg-[#C6A15B]/30'
                          }`}
                        />
                      ))}
                    </div>

                    <button
                      onClick={goToNextSpread}
                      disabled={currentSpread === totalSpreads}
                      className="w-10 h-10 rounded-full border border-[#C6A15B]/30 bg-black/40 flex items-center justify-center text-[#C6A15B] hover:bg-[#C6A15B]/15 transition-all duration-300 disabled:opacity-20 cursor-pointer"
                    >
                      <ChevronRight className="w-6 h-6" />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Opened Book Mobile Layout (< 768px, portrait scrollable swipe-friendly layout) */}
          <div className="md:hidden w-full flex flex-col items-center px-2">
            <AnimatePresence mode="wait">
              {currentMobilePage === 0 ? (
                /* Closed Cover (Mobile) */
                <motion.div
                  key="cover-mobile"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  onClick={() => setCurrentMobilePage(1)}
                  className={`w-full max-w-[340px] aspect-[1/1.45] rounded-2xl border-y border-r p-8 flex flex-col justify-between relative cursor-pointer overflow-hidden
                    ${isMenuLight
                      ? 'menu-cover-light shadow-[6px_20px_50px_rgba(100,70,30,0.30)] border-[#C6A15B]/35'
                      : 'menu-cover-dark shadow-[0_20px_50px_rgba(0,0,0,0.85)] border-[#2a2a2a]'
                    }`}
                >
                  {/* Texture overlay */}
                  {isMenuLight ? (
                    <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/linen.png')] opacity-[0.18] mix-blend-multiply pointer-events-none" />
                  ) : (
                    <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/leather.png')] opacity-35 mix-blend-overlay pointer-events-none" />
                  )}

                  <div className={`absolute inset-3 border rounded-xl pointer-events-none ${isMenuLight ? 'border-[#C6A15B]/22' : 'border-[#C6A15B]/25'}`} />
                  
                  <div className={`absolute top-2.5 left-2.5 text-xl menu-font-heading ${isMenuLight ? 'text-[#C6A15B]/45' : 'text-[#C6A15B]/65'}`}>⚜</div>
                  <div className={`absolute top-2.5 right-2.5 text-xl menu-font-heading ${isMenuLight ? 'text-[#C6A15B]/45' : 'text-[#C6A15B]/65'}`}>⚜</div>
                  <div className={`absolute bottom-2.5 left-2.5 text-xl menu-font-heading ${isMenuLight ? 'text-[#C6A15B]/45' : 'text-[#C6A15B]/65'}`}>⚜</div>
                  <div className={`absolute bottom-2.5 right-2.5 text-xl menu-font-heading ${isMenuLight ? 'text-[#C6A15B]/45' : 'text-[#C6A15B]/65'}`}>⚜</div>

                  <div className="flex justify-center z-10 mt-4">
                    <div className={`w-16 h-16 border flex items-center justify-center rounded-sm rotate-45
                      ${isMenuLight
                        ? 'border-[#C6A15B]/45 bg-[rgba(198,161,91,0.08)] shadow-[inset_0_0_12px_rgba(198,161,91,0.1)]'
                        : 'border-[#C6A15B]/40 bg-black/40 shadow-[inset_0_0_16px_rgba(0,0,0,0.8)]'
                      }`}>
                      <div className={`w-14 h-14 border flex items-center justify-center ${isMenuLight ? 'border-[#C6A15B]/22' : 'border-[#C6A15B]/18'}`}>
                        <span className={`menu-font-heading text-2xl tracking-widest font-light select-none -rotate-45 ${isMenuLight ? 'text-[#2A2118]' : 'text-[#C6A15B]'}`}>Z</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-center z-10 py-4 flex-1 flex flex-col justify-center mt-2">
                    <h2 className={`text-2.5xl menu-font-heading font-light tracking-[0.24em] uppercase mb-1.5 ${isMenuLight ? 'text-[#2A2118]' : 'text-[#C6A15B]'}`}>
                      VAYQAR
                    </h2>
                    <div className={`mx-auto h-px w-10 mb-2 ${isMenuLight ? 'bg-[#C6A15B]/38' : 'bg-[#C6A15B]/45'}`} />
                    <p className={`text-[8.5px] uppercase menu-font-body tracking-[0.35em] font-semibold ${isMenuLight ? 'text-[#C6A15B]' : 'text-[#C6A15B]/80'}`}>
                      Fine Dining
                    </p>
                  </div>

                  <div className="text-center z-10">
                    <button
                      className={`border px-6 py-2 rounded-full text-[9px] font-bold uppercase tracking-[0.25em] transition-all duration-300 menu-font-body
                        ${isMenuLight
                          ? 'border-[#C6A15B]/45 text-[#2A2118] bg-transparent hover:bg-[#C6A15B]/10'
                          : 'border-[#C6A15B]/40 text-[#C6A15B] bg-transparent hover:bg-[#C6A15B]/08'
                        }`}
                    >
                      Open Menu
                    </button>
                  </div>
                </motion.div>
              ) : (
                /* Opened Pages (Mobile Single Portrait Page with Swipe animation) */
                <motion.div
                  key="mobile-page-panel"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                  className="w-full flex flex-col items-center"
                >
                  <div className="w-full flex items-center justify-between mb-4 px-2">
                    <button
                      onClick={() => setCurrentMobilePage(0)}
                      className="text-[10px] uppercase tracking-widest text-[#C6A15B]/80 hover:text-[#C6A15B] flex items-center gap-1.5 transition-colors cursor-pointer bg-[rgba(198,161,91,0.05)] border border-[#C6A15B]/15 px-3.5 py-1.5 rounded-full"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" /> Cover
                    </button>
                    <span className="text-[10px] tracking-widest text-muted-foreground uppercase font-medium">
                      Page {currentMobilePage} of {bookPages.length}
                    </span>
                  </div>

                  {/* Parchment Single Page Container */}
                  <div className={`w-full max-w-[360px] shadow-[0_15px_40px_rgba(0,0,0,0.6)] rounded-2xl min-h-[480px] pt-6 px-6 pb-4 relative flex flex-col justify-between border overflow-hidden
                    ${isMenuLight
                      ? 'menu-paper-light-left border-[#D4BF8A]/35 text-[#2c221a]'
                      : 'menu-paper-dark-left border-[#2D2820]/60 text-[#efeae0]'
                    }`}>
                    <div className={`absolute top-3 left-3 text-sm menu-font-heading ${isMenuLight ? 'text-[#C6A15B]/30' : 'text-[#C6A15B]/20'}`}>⚜</div>
                    <div className={`absolute top-3 right-3 text-sm menu-font-heading ${isMenuLight ? 'text-[#C6A15B]/30' : 'text-[#C6A15B]/20'}`}>⚜</div>

                    {/* Content */}
                    <div className="flex-1 flex flex-col justify-center py-2">
                      {renderPageContent(bookPages[currentMobilePage - 1], 'mobile', setSelectedDish, handleCategoryClick, categories, bookPages, isMenuLight)}
                    </div>

                    {/* Footer */}
                    <div className={`grid grid-cols-3 items-center text-[9px] tracking-wider font-medium border-t pt-2 mt-2 ${isMenuLight ? 'border-[#C6A15B]/22 text-[#8A7256]' : 'border-[#C6A15B]/10 text-[#8A7055]'}`}>
                      <div className="text-left">
                        {currentMobilePage > 1 ? (
                          <button
                            onClick={() => setCurrentMobilePage((prev) => Math.max(1, prev - 1))}
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-sm text-[8px] font-semibold uppercase tracking-[0.15em] active:scale-[0.96] transition-all duration-200 cursor-pointer
                              ${isMenuLight
                                ? 'bg-[#2A2118] text-[#C6A15B] border border-[#C6A15B]/40 hover:bg-[#C6A15B] hover:text-[#2A2118]'
                                : 'bg-transparent text-[#C6A15B] border border-[#C6A15B]/30 hover:bg-[#C6A15B]/15'
                              }`}
                          >
                            <span>‹</span> PREV
                          </button>
                        ) : (
                          <span className={`text-[8px] tracking-widest font-semibold ${isMenuLight ? 'text-[#C6A15B]/45' : 'text-[#C6A15B]/22'}`}>VAYQAR</span>
                        )}
                      </div>
                      <div className="text-center">
                        <span className="text-[9px] font-medium">Page {currentMobilePage}</span>
                      </div>
                      <div className="text-right">
                        {currentMobilePage < bookPages.length ? (
                          <button
                            onClick={() => setCurrentMobilePage((prev) => Math.min(bookPages.length, prev + 1))}
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-sm text-[8px] font-semibold uppercase tracking-[0.15em] active:scale-[0.96] transition-all duration-200 cursor-pointer
                              ${isMenuLight
                                ? 'bg-[#2A2118] text-[#C6A15B] border border-[#C6A15B]/40 hover:bg-[#C6A15B] hover:text-[#2A2118]'
                                : 'bg-transparent text-[#C6A15B] border border-[#C6A15B]/30 hover:bg-[#C6A15B]/15'
                              }`}
                          >
                            NEXT <span>›</span>
                          </button>
                        ) : (
                          <span className={`text-[8px] tracking-widest font-semibold ${isMenuLight ? 'text-[#C6A15B]/45' : 'text-[#C6A15B]/22'}`}>VAYQAR</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Mobile Navigation controls */}
                  <div className="flex items-center gap-6 mt-6">
                    <button
                      onClick={() => setCurrentMobilePage((prev) => Math.max(1, prev - 1))}
                      disabled={currentMobilePage === 1}
                      className="w-9 h-9 rounded-full border border-[#C6A15B]/30 bg-black/40 flex items-center justify-center text-[#C6A15B] hover:bg-[#C6A15B]/15 transition-all duration-300 disabled:opacity-20 cursor-pointer"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>

                    <span className="text-[10px] text-[#C6A15B] uppercase tracking-[0.25em] font-medium menu-font-body">
                      Swipe or Tap
                    </span>

                    <button
                      onClick={() => setCurrentMobilePage((prev) => Math.min(bookPages.length, prev + 1))}
                      disabled={currentMobilePage === bookPages.length}
                      className="w-9 h-9 rounded-full border border-[#C6A15B]/30 bg-black/40 flex items-center justify-center text-[#C6A15B] hover:bg-[#C6A15B]/15 transition-all duration-300 disabled:opacity-20 cursor-pointer"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>

      </div>

      {/* Floating luxury hotel-style details popup Modal on all devices */}
      <AnimatePresence>
        {selectedDish && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/90 backdrop-blur-[2px]"
              onClick={() => setSelectedDish(null)}
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 10 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="bg-[#120f0d] border border-[#b0944f]/30 rounded-2xl w-full max-w-md overflow-hidden shadow-[0_25px_60px_-15px_rgba(0,0,0,0.95)] relative z-10 max-h-[90vh] flex flex-col"
            >
              {/* Close Button */}
              <button
                onClick={() => setSelectedDish(null)}
                className="absolute top-4 right-4 text-[#efeae0]/70 hover:text-ring bg-black/40 hover:bg-black/60 p-2 rounded-full cursor-pointer z-30 transition-all duration-300 border border-white/5"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-3.5 h-3.5">
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>

              {/* Scrollable details container */}
              <div className="overflow-y-auto flex-1 p-6 space-y-5">
                
                {/* Image */}
                <div className="relative w-full h-52 rounded-xl overflow-hidden border border-[#b0944f]/10">
                  <Image
                    src={selectedDish.image_url || 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=800'}
                    alt={selectedDish.name}
                    fill
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#120f0d] via-transparent to-transparent" />
                  
                  {/* Badges */}
                  <div className="absolute bottom-4 left-4 flex gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-widest ${
                      isVegDish(selectedDish.name, selectedDish.description || '') 
                        ? 'bg-emerald-950/80 border border-emerald-500/40 text-emerald-400' 
                        : 'bg-red-950/80 border border-red-500/40 text-red-400'
                    }`}>
                      {isVegDish(selectedDish.name, selectedDish.description || '') ? 'Veg' : 'Non-Veg'}
                    </span>
                  </div>
                </div>

                {/* Dish content */}
                <div className="space-y-3">
                  <h3 className="text-xl font-heading text-foreground uppercase tracking-widest font-serif">
                    {selectedDish.name}
                  </h3>

                  <p className="text-lg font-heading text-ring">
                    <span className="font-sans font-medium">$</span>{selectedDish.price.toFixed(0)}
                  </p>

                  <p className="text-muted-foreground text-xs leading-relaxed font-sans font-light">
                    {selectedDish.description}
                  </p>

                  {/* Tech specs block */}
                  <div className="pt-4 border-t border-[#b0944f]/25 space-y-3">
                    
                    {/* Ingredients */}
                    <div className="flex flex-col gap-1 text-xs">
                      <span className="text-muted-foreground font-sans font-medium uppercase tracking-wider text-[10px]">Ingredients</span>
                      <p className="text-[11px] text-[#efeae0] italic leading-relaxed">
                        {getIngredientsList(selectedDish.name)}
                      </p>
                    </div>

                  </div>
                </div>

              </div>

              {/* Action area */}
              <div className="p-5 bg-[#090706] border-t border-[#b0944f]/25">
                <button
                  onClick={() => handleAddToCart(selectedDish)}
                  className="w-full bg-gradient-to-r from-[#c9a84c] via-[#dfbf66] to-[#c9a84c] bg-[length:200%_auto] text-black hover:bg-right py-4 px-6 font-bold uppercase tracking-[0.2em] text-[10px] rounded-xl shadow-[0_4px_20px_rgba(201,168,76,0.22)] hover:shadow-[0_6px_25px_rgba(201,168,76,0.4)] hover:scale-[1.015] active:scale-[0.98] transition-all duration-500 ease-out cursor-pointer flex items-center justify-center gap-2 border border-[#efeae0]/10"
                >
                  <ShoppingBag className="w-4 h-4 stroke-[2.2]" /> Add to Cart
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  )
}

// Sub-ingredient detail generator based on names
function getIngredientsList(name: string) {
  const low = name.toLowerCase()
  if (low.includes('hummus')) {
    return 'Organic chickpeas, tahini paste, garlic bulbs, lemon zest, cold-pressed olive oil, smoked Spanish paprika, micro cilantro, sea salt.'
  }
  if (low.includes('tabbouleh')) {
    return 'Italian flat parsley, organic mint leaves, red heirloom cherry tomatoes, cracked bulghur wheat, fresh lemon juice, organic rosewater.'
  }
  if (low.includes('kebab') || low.includes('kafta')) {
    return 'Wagyu beef (A5 grade), wild sumac, ground cardamom, flat parsley, organic white onion, nutmeg, freshly baked Levant flatbread.'
  }
  if (low.includes('lamb') || low.includes('chop')) {
    return 'Australian organic lamb loin chops, garlic cloves, rosemary, fresh thyme, virgin cold olive oil, Levant spice blend, oak wood smoke.'
  }
  if (low.includes('sayadieh') || low.includes('bass')) {
    return 'Wild-caught black sea bass, saffron threads, wild rice, pine nuts, sesame tahini, lemon tarator reduction, olive oil.'
  }
  if (low.includes('knafeh')) {
    return 'Shredded kataifi pastry, Levant sweet cheese, orange blossom distillate, organic flower honey, crushed Aleppo green pistachios.'
  }
  return 'Premium handpicked Levant organic spices, fresh local herbs, virgin olive oil, chef blend seasoning.'
}

// Inner Book Page Renderer Component
function renderPageContent(
  page: BookPageData | undefined,
  position: 'left' | 'right' | 'mobile',
  onSelectDish: (item: any) => void,
  onCategoryClick?: (categoryId: string) => void,
  categories?: any[],
  bookPages?: BookPageData[],
  isMenuLight?: boolean
) {
  if (!page) {
    return (
      <div className="flex-1 flex items-center justify-center text-center py-10">
        <span className={`text-[10px] italic font-medium tracking-wide menu-font-heading ${isMenuLight ? 'text-[#8A7256]/30' : 'text-[#C6A15B]/20'}`}>
          Parchment reserved for Royal Chefs
        </span>
      </div>
    )
  }

  const headingColor = isMenuLight ? 'text-[#2A2118]' : 'text-[#efeae0]'
  const accentGold   = isMenuLight ? 'text-[#8A7256]' : 'text-[#C6A15B]'
  const bodyText     = isMenuLight ? 'text-[#5C4D3C]' : 'text-[#C5BBAA]'
  const dividerLine  = isMenuLight ? 'bg-[#C6A15B]/35' : 'bg-[#C6A15B]/18'

  switch (page.type) {
    case 'intro':
      return (
        <div className="flex-1 flex flex-col justify-center text-center items-center py-5 px-3">
          <span className={`text-sm mb-3.5 menu-font-heading ${accentGold}`}>⚜</span>
          <h3 className={`text-2xl md:text-3xl font-light tracking-[0.14em] uppercase mb-1.5 menu-font-heading ${headingColor} ${page.layout_style === 'left' ? 'text-left w-full' : page.layout_style === 'right' ? 'text-right w-full' : 'text-center'}`}>
            {page.title}
          </h3>
          <p className={`text-[9px] uppercase tracking-[0.28em] font-semibold mb-5 menu-font-body ${accentGold} ${page.layout_style === 'left' ? 'text-left w-full' : page.layout_style === 'right' ? 'text-right w-full' : 'text-center'}`}>
            {page.subtitle}
          </p>
          <div className={`w-10 h-px mb-5 ${dividerLine} ${page.layout_style === 'left' ? 'mr-auto' : page.layout_style === 'right' ? 'ml-auto' : 'mx-auto'}`}></div>
          
          {page.image_url && (
            <div className={`w-full h-44 md:h-56 relative mb-5 rounded-md overflow-hidden border shadow-sm ${isMenuLight ? 'border-[#C6A15B]/25' : 'border-[#C6A15B]/15'}`}>
              <Image src={page.image_url} alt={page.title || ''} fill className="object-cover" />
            </div>
          )}
          
          <p className={`text-[10px] leading-[1.65] italic max-w-md menu-font-heading tracking-wide ${bodyText} ${page.layout_style === 'left' ? 'text-left w-full' : page.layout_style === 'right' ? 'text-right w-full' : 'text-center'}`}>
            &quot;{page.description}&quot;
          </p>
          <div className={`w-10 h-px mt-5 ${dividerLine} ${page.layout_style === 'left' ? 'mr-auto' : page.layout_style === 'right' ? 'ml-auto' : 'mx-auto'}`}></div>
        </div>
      )

    case 'category_intro':
      return (
        <div className="flex-1 flex flex-col justify-center items-center text-center py-5 px-3">
          <div className={`border p-6 md:p-8 rounded-lg relative w-full h-full flex flex-col justify-center items-center ${isMenuLight ? 'border-[#C6A15B]/25 bg-black/[0.01]' : 'border-[#C6A15B]/15 bg-white/[0.01]'}`}>
            {/* Elegant corner borders */}
            <div className={`absolute top-2 left-2 w-3.5 h-3.5 border-t border-l ${isMenuLight ? 'border-[#C6A15B]/35' : 'border-[#C6A15B]/22'}`}></div>
            <div className={`absolute top-2 right-2 w-3.5 h-3.5 border-t border-r ${isMenuLight ? 'border-[#C6A15B]/35' : 'border-[#C6A15B]/22'}`}></div>
            <div className={`absolute bottom-2 left-2 w-3.5 h-3.5 border-b border-l ${isMenuLight ? 'border-[#C6A15B]/35' : 'border-[#C6A15B]/22'}`}></div>
            <div className={`absolute bottom-2 right-2 w-3.5 h-3.5 border-b border-r ${isMenuLight ? 'border-[#C6A15B]/35' : 'border-[#C6A15B]/22'}`}></div>
            
            <span className={`text-[8.5px] uppercase tracking-[0.32em] font-semibold mb-2.5 menu-font-body ${accentGold}`}>Chapter Selection</span>
            <h3 className={`text-xl md:text-2xl font-light tracking-[0.16em] uppercase mb-3.5 menu-font-heading ${headingColor}`}>
              {page.title}
            </h3>
            <div className={`w-8 h-px mb-4.5 ${dividerLine}`}></div>
            <p className={`text-[10px] leading-[1.65] italic max-w-[240px] menu-font-heading tracking-wide ${bodyText}`}>
              {page.description}
            </p>
            <span className={`text-base mt-5.5 menu-font-heading ${accentGold}`}>⚜</span>
          </div>
        </div>
      )

    case 'items':
      return (
        <div className="flex-1 flex flex-col justify-start py-2 px-1 h-full menu-font-body">
          {/* Header - Strictly top-left aligned category title */}
          <div className="text-left mb-4.5 shrink-0">
            <h3 className={`text-xl md:text-2xl font-light tracking-[0.15em] uppercase menu-font-heading ${headingColor}`}>
              {page.categoryName}
            </h3>
            {/* Attractive animated tap-to-explore badge */}
            <div className="mt-2 inline-flex items-center gap-2 select-none"
              style={{
                background: isMenuLight 
                  ? 'linear-gradient(90deg, rgba(198,161,91,0.05) 0%, rgba(198,161,91,0.18) 50%, rgba(198,161,91,0.05) 100%)'
                  : 'linear-gradient(90deg, rgba(198,161,91,0.06) 0%, rgba(198,161,91,0.22) 50%, rgba(198,161,91,0.06) 100%)',
                border: isMenuLight 
                  ? '1px solid rgba(198,161,91,0.28)' 
                  : '1px solid rgba(198,161,91,0.18)',
                borderRadius: '999px',
                padding: '2.5px 9px 2.5px 6.5px',
                boxShadow: isMenuLight 
                  ? '0 0 10px 1px rgba(198,161,91,0.15)' 
                  : '0 0 12px 1px rgba(198,161,91,0.22)',
                animation: 'menuHintGlow 2.4s ease-in-out infinite'
              }}
            >
              <span
                style={{ display: 'inline-block', fontSize: '11px', animation: 'tapBounce 1.4s ease-in-out infinite' }}
                aria-label="tap"
              >👆</span>
              <span
                style={{
                  fontSize: '8.5px',
                  fontFamily: 'var(--font-inter), sans-serif',
                  fontWeight: 600,
                  letterSpacing: '0.14em',
                  textTransform: 'uppercase',
                  background: isMenuLight
                    ? 'linear-gradient(90deg, #8A7256, #C6A15B, #8A7256)'
                    : 'linear-gradient(90deg, #C6A15B, #FFEFA6, #C6A15B)',
                  backgroundSize: '200% auto',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                  animation: 'shimmerText 2.2s linear infinite'
                }}
              >Tap dish to view its story &amp; details</span>
              <Sparkles className="w-2.5 h-2.5 shrink-0" style={{ color: '#C6A15B' }} />
            </div>
            <style>{`
              @keyframes menuHintGlow {
                0%, 100% { box-shadow: 0 0 8px 1px rgba(198,161,91,0.15); }
                50% { box-shadow: 0 0 16px 3px rgba(198,161,91,0.35); }
              }
              @keyframes tapBounce {
                0%, 100% { transform: translateY(0px) rotate(-10deg); }
                40% { transform: translateY(-3px) rotate(10deg); }
                70% { transform: translateY(-1.5px) rotate(-5deg); }
              }
              @keyframes shimmerText {
                0% { background-position: 0% center; }
                100% { background-position: 200% center; }
              }
            `}</style>
          </div>

          {/* Dishes list - Vertically stacked, one below another on all devices */}
          <div className="flex flex-col gap-y-3.5 w-full flex-1 content-start overflow-hidden">
            {page.items?.map((item) => {
              const veg = !['wagyu', 'lamb', 'kebab', 'kafta', 'bass', 'chicken', 'beef', 'chop', 'fish', 'meat', 'seafood'].some((word) => 
                (item.name + ' ' + (item.description || '')).toLowerCase().includes(word)
              )

              return (
                <div 
                  key={item.id} 
                  onClick={() => {
                    onSelectDish(item);
                  }}
                  className="group cursor-pointer flex flex-col hover:opacity-95 transition-opacity py-0.5"
                >
                  <div className="flex justify-between items-baseline gap-1.5 w-full">
                    
                    {/* Veg/non-veg dot + Dish Name */}
                    <div className="flex items-center gap-2 min-w-0 group-hover:translate-x-1 transition-transform duration-250 ease-out">
                      {veg ? (
                        <span className="w-2 h-2 rounded-full bg-[#3B7A57] border border-[#3B7A57]/30 shrink-0 inline-block group-hover:scale-110 transition-transform duration-200" title="Vegetarian" />
                      ) : (
                        <span className="w-2 h-2 rounded-full bg-[#B22222] border border-[#B22222]/30 shrink-0 inline-block group-hover:scale-110 transition-transform duration-200" title="Non-Vegetarian" />
                      )}
                      <h4 className={`text-[12.5px] md:text-[14.5px] font-medium uppercase truncate transition-colors duration-200 menu-font-heading ${headingColor} group-hover:text-[#C6A15B]`}>
                        {item.name}
                      </h4>
                    </div>

                    {/* Dotted Line leader and Price */}
                    <div className={`flex-1 border-b border-dotted mx-1.5 relative top-[-4px] transition-colors duration-300 ${isMenuLight ? 'border-[#C6A15B]/25 group-hover:border-[#C6A15B]/65' : 'border-[#C6A15B]/15 group-hover:border-[#C6A15B]/40'}`} />
                    <div className="flex items-center gap-1 shrink-0 select-none">
                      <span className={`text-[12.5px] md:text-[14.5px] font-medium font-heading transition-colors duration-200 ${headingColor} group-hover:text-[#C6A15B]`}>
                        <span className="font-sans font-normal text-[11px] md:text-[13px] mr-px">$</span>{item.price.toFixed(0)}
                      </span>
                      <span className="text-[#C6A15B] opacity-0 -translate-x-1.5 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 ease-out flex items-center justify-center shrink-0 ml-1">
                        <Eye className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )

    case 'table_of_contents':
      return (
        <div className="flex-1 flex flex-col justify-start py-5 px-3 h-full overflow-hidden">
          {/* Header */}
          <div className="text-center mb-5 shrink-0">
            <span className={`text-[8.5px] uppercase tracking-[0.32em] font-semibold menu-font-body ${accentGold}`}>
              {page.subtitle || 'Index'}
            </span>
            <h3 className={`text-xl md:text-2xl font-light tracking-[0.16em] uppercase mt-1 menu-font-heading ${headingColor}`}>
              {page.title || 'Culinary Chapters'}
            </h3>
            <div className={`w-10 h-px mx-auto mt-3.5 ${dividerLine}`}></div>
          </div>

          {/* Chapter List */}
          <div className="flex-1 flex flex-col justify-center gap-y-3.5 max-w-md mx-auto w-full">
            {categories && categories.length > 0 ? (
              categories.map((cat: any, index: number) => {
                const startPage = bookPages?.find(
                  (p) => p.categoryId === cat.id && (p.type === 'category_intro' || p.type === 'items')
                );
                const startPageNum = startPage?.pageNum ?? null;
                const num = String(index + 1).padStart(2, '0');
                return (
                  <div
                    key={cat.id}
                    onClick={() => onCategoryClick?.(cat.id)}
                    className="group cursor-pointer flex flex-col hover:opacity-90 transition-opacity duration-200"
                  >
                    <div className="flex justify-between items-baseline gap-2 w-full">
                      <div className="flex items-baseline gap-2.5 min-w-0">
                        <span className={`text-[10px] font-semibold tracking-wider shrink-0 menu-font-body ${accentGold}`}>
                          {num}.
                        </span>
                        <h4 className={`text-[12.5px] md:text-[14.5px] font-medium uppercase truncate transition-colors duration-200 menu-font-heading ${headingColor} group-hover:text-[#C6A15B]`}>
                          {cat.name}
                        </h4>
                      </div>
                      <div className={`flex-1 border-b border-dotted mx-1.5 relative top-[-4px] transition-colors duration-300 ${isMenuLight ? 'border-[#C6A15B]/25 group-hover:border-[#C6A15B]/65' : 'border-[#C6A15B]/15 group-hover:border-[#C6A15B]/40'}`} />
                      {startPageNum !== null ? (
                        <span className={`text-[12px] md:text-[14px] font-medium shrink-0 font-heading ${accentGold}`}>
                          {startPageNum}
                        </span>
                      ) : (
                        <span className={`text-[10px] shrink-0 font-heading italic opacity-40 ${accentGold}`}>—</span>
                      )}
                    </div>
                    {cat.description && (
                      <p className={`text-[9.5px] italic ml-7 mt-0.5 line-clamp-1 menu-font-body ${isMenuLight ? 'text-[#5C4D3C]/75' : 'text-[#C5BBAA]/70'}`}>
                        {cat.description}
                      </p>
                    )}
                  </div>
                );
              })
            ) : (
              <p className={`text-center text-[10px] italic menu-font-body ${isMenuLight ? 'text-[#5C4D3C]/60' : 'text-[#C5BBAA]/50'}`}>
                Categories will appear here once added from the Builder.
              </p>
            )}
          </div>

          {/* Footer Ornament */}
          <div className="text-center mt-5 shrink-0">
            <span className={`text-base menu-font-heading ${accentGold}`}>⚜</span>
          </div>
        </div>
      )

    case 'back_cover':
      return (
        <div className="flex-1 flex flex-col justify-center text-center items-center py-5 px-3">
          <span className={`text-2xl mb-3 menu-font-heading ${accentGold}`}>⚜</span>
          <h3 className={`text-xl md:text-2xl font-light tracking-[0.14em] uppercase mb-3.5 menu-font-heading ${headingColor} ${page.layout_style === 'left' ? 'text-left w-full' : page.layout_style === 'right' ? 'text-right w-full' : 'text-center'}`}>
            {page.title || 'FINE DINING LOUNGE'}
          </h3>
          <div className={`w-10 h-px mb-5 ${dividerLine} ${page.layout_style === 'left' ? 'mr-auto' : page.layout_style === 'right' ? 'ml-auto' : 'mx-auto'}`}></div>
          
          {page.image_url && (
            <div className={`w-full h-44 md:h-56 relative mb-5 rounded-md overflow-hidden border shadow-sm ${isMenuLight ? 'border-[#C6A15B]/25' : 'border-[#C6A15B]/15'}`}>
              <Image src={page.image_url} alt={page.title || ''} fill className="object-cover" />
            </div>
          )}

          <p className={`text-[10px] leading-[1.65] italic max-w-sm menu-font-heading tracking-wide mb-5 ${bodyText} ${page.layout_style === 'left' ? 'text-left w-full' : page.layout_style === 'right' ? 'text-right w-full' : 'text-center'}`}>
            &quot;{page.description}&quot;
          </p>
          <div className={`w-10 h-px mb-5 ${dividerLine} ${page.layout_style === 'left' ? 'mr-auto' : page.layout_style === 'right' ? 'ml-auto' : 'mx-auto'}`}></div>
          
          <span className={`text-[8.5px] uppercase tracking-[0.32em] font-semibold menu-font-body ${accentGold}`}>
            Reserve via Table Portal Above
          </span>
        </div>
      )

    default:
      return null
  }
}
