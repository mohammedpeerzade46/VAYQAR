import { supabase } from '@/lib/supabase'
import HomeClient from './HomeClient'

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

export const dynamic = 'force-dynamic' // Force dynamic rendering so Builder changes are instantly visible

export default async function HomePage() {
  let categories = FALLBACK_CATEGORIES
  let menuItems = FALLBACK_ITEMS
  let galleryImages = FALLBACK_GALLERY_IMAGES
  let featuredItems = FALLBACK_FEATURED_ITEMS

  try {
    const [
      { data: catData, error: catError },
      { data: itemsData, error: itemsError },
      { data: galleryData, error: galleryError },
      { data: featData, error: featError }
    ] = await Promise.all([
      supabase.from('categories').select('*').order('display_order', { ascending: true }),
      supabase.from('menu_items').select('*').eq('availability', true),
      (supabase as any).from('gallery_images').select('*').order('image_order', { ascending: true }),
      supabase.from('featured_items').select('*').eq('is_visible', true).order('display_order', { ascending: true })
    ])

    if (!catError && catData?.length) categories = catData
    if (!itemsError && itemsData?.length) menuItems = itemsData
    if (!galleryError && galleryData?.length) galleryImages = galleryData
    if (!featError && featData?.length) featuredItems = featData
  } catch (error) {
    console.error("Error fetching homepage data:", error)
  }

  return (
    <HomeClient
      initialCategories={categories}
      initialMenuItems={menuItems}
      initialGalleryImages={galleryImages}
      initialFeaturedItems={featuredItems}
    />
  )
}