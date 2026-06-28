import { supabase } from '@/lib/supabase'
import MenuClient from './MenuClient'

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

export const dynamic = 'force-dynamic' // Force dynamic rendering so Builder changes are instantly visible

export default async function MenuPage() {
  let categories = FALLBACK_CATEGORIES
  let menuItems = FALLBACK_ITEMS
  let customPages: any[] = []

  try {
    const [
      { data: catData, error: catError },
      { data: itemsData, error: itemsError },
      { data: customPagesData, error: customPagesError }
    ] = await Promise.all([
      supabase.from('categories').select('*').order('display_order', { ascending: true }),
      supabase.from('menu_items').select('*').eq('availability', true),
      supabase.from('custom_pages').select('*').order('page_order', { ascending: true })
    ])

    if (!catError && catData?.length) categories = catData
    if (!itemsError && itemsData?.length) menuItems = itemsData
    if (!customPagesError && customPagesData?.length) customPages = customPagesData
  } catch (error) {
    console.error("Error fetching menu page data:", error)
  }

  return (
    <MenuClient
      initialCategories={categories}
      initialMenuItems={menuItems}
      initialCustomPages={customPages}
    />
  )
}
