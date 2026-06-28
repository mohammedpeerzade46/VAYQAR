import { createClient } from '@supabase/supabase-js'
import { Database } from './database.types'

// Detect if Supabase is properly configured
function isSupabaseConfigured() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
  return url.startsWith('http') && !url.includes('your_')
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://localhost:54321'
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'dummy_anon_key'

// Default seed data for offline mode
const SEED_CATEGORIES = [
  { id: 'cat-1', name: 'Cold & Hot Mezza', slug: 'mezza', display_order: 1, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 'cat-2', name: 'Premium Grills', slug: 'grills', display_order: 2, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 'cat-3', name: 'Signature Mains', slug: 'mains', display_order: 3, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 'cat-4', name: 'Levant Desserts', slug: 'desserts', display_order: 4, created_at: new Date().toISOString(), updated_at: new Date().toISOString() }
]

const SEED_MENU_ITEMS = [
  {
    id: 'item-1',
    category_id: 'cat-1',
    name: 'Artisanal Smoked Hummus',
    description: 'Creamy organic chickpeas whipped with premium tahini, organic green olive oil, smoked paprika, and micro herbs. Served with wood-fired bread.',
    price: 14.00,
    image_url: 'https://images.unsplash.com/photo-1547058886-af77992d478c?auto=format&fit=crop&q=80&w=800',
    availability: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'item-2',
    category_id: 'cat-1',
    name: 'Heirloom Tabbouleh Rose',
    description: 'Finely chopped Italian parsley, heirloom ruby cherry tomatoes, organic mint, burghul, fresh lime juice, and a delicate splash of pure rosewater extract.',
    price: 16.50,
    image_url: 'https://images.unsplash.com/photo-1608897013039-887f21d8c804?auto=format&fit=crop&q=80&w=800',
    availability: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'item-3',
    category_id: 'cat-2',
    name: 'Wagyu Kafta Kebab',
    description: 'Charcoal-grilled Wagyu beef infused with fine vayqar, chopped parsley, organic onions, and Levant spices. Presented on sumac-onion thin bread.',
    price: 38.00,
    image_url: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=800',
    availability: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'item-4',
    category_id: 'cat-2',
    name: 'Lollipop Lamb Chops',
    description: 'Perfectly marinated Australian lamb chops with fresh rosemary, wild mountain thyme, garlic cloves, and extra virgin olive oil, charred over natural oak coals.',
    price: 42.00,
    image_url: 'https://images.unsplash.com/photo-1603048588665-791ca8aea617?auto=format&fit=crop&q=80&w=800',
    availability: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'item-5',
    category_id: 'cat-3',
    name: 'Truffle Sayadieh',
    description: 'Black sea bass served over aromatic spiced wild rice, drizzled with luxurious truffle-infused tahini tarator sauce and toasted pine nuts.',
    price: 46.00,
    image_url: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&q=80&w=800',
    availability: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'item-6',
    category_id: 'cat-4',
    name: 'Pistachio Knafeh Nest',
    description: 'Warm, crispy sweet cheese pastry soaked in aromatic orange blossom honey syrup, encrusted with brilliant premium green Aleppo pistachios.',
    price: 18.00,
    image_url: 'https://images.unsplash.com/photo-1519676867240-f03562e64548?auto=format&fit=crop&q=80&w=800',
    availability: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
]

const SEED_GALLERY_IMAGES = [
  {
    id: 'gal-1',
    image_url: 'https://images.unsplash.com/photo-1547058886-af77992d478c?auto=format&fit=crop&q=80&w=800',
    image_order: 1,
    created_at: new Date().toISOString()
  },
  {
    id: 'gal-2',
    image_url: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=800',
    image_order: 2,
    created_at: new Date().toISOString()
  },
  {
    id: 'gal-3',
    image_url: 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&q=80&w=800',
    image_order: 3,
    created_at: new Date().toISOString()
  },
  {
    id: 'gal-4',
    image_url: 'https://images.unsplash.com/photo-1519676867240-f03562e64548?auto=format&fit=crop&q=80&w=800',
    image_order: 4,
    created_at: new Date().toISOString()
  }
]

const SEED_CUSTOM_PAGES = [
  {
    id: 'page-1',
    title: 'The Art of Vayqar',
    subtitle: 'A Culinary Odyssey of the Levant',
    description: 'In the heart of the Levant, culinary heritage is not merely written; it is felt. Our journey begins with hand-harvested wild thyme, crushed sumac berries, and golden oil pressed from ancient olive groves. Each aroma holds a memory, and every bite carries the centuries-old story of our ancestors.',
    type: 'intro',
    page_order: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'page-2',
    title: 'Purity in Every Grain',
    subtitle: 'Sourcing the Sacred Ingredients',
    description: 'We believe that luxury lies in purity. From the vibrant red Aleppo peppers dried under the desert sun to the cold-pressed olives from the mountains of Lebanon, we source our ingredients directly from family-owned estates. No shortcuts, no compromise—only the raw, authentic taste of Levant history.',
    type: 'intro',
    page_order: 2,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'page-3',
    title: 'A Legacy Concluded',
    subtitle: 'Until We Meet Again',
    description: 'As the evening winds down and the wood fire turns to embers, we thank you for sharing our table. The Levant kitchen is one of eternal hospitality, where every guest is family and every departure is merely a promise of return. May your path be filled with peace, flavor, and warmth.',
    type: 'back_cover',
    page_order: 3,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
]

const SEED_FEATURED_ITEMS = [
  {
    id: 'feat-1',
    title: 'Modern Levant Masterpiece',
    subtitle: 'Charcoal-grilled fusion infused with rare organic Levant spices',
    image_url: '/hero/dish_placeholder_1.png',
    popup_cards: [
      { id: 'card-1', type: 'rating', title: '4.9/5 Rating', subtitle: 'From 2K+ reviews', delay: 0.1, position: 'top-right' },
      { id: 'card-2', type: 'chef', title: "Chef's Choice", subtitle: 'Signature Creation', delay: 0.3, position: 'middle-right' },
      { id: 'card-3', type: 'favorite', title: 'Customer Favorite', subtitle: 'Ordered by 10K+', delay: 0.5, position: 'bottom-right' }
    ],
    linked_menu_item: 'item-3',
    is_visible: true,
    display_order: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'feat-2',
    title: 'The Herb-Infused Signature',
    subtitle: 'Slow-roasted delicacy served on a bed of gold-pressed olive oil',
    image_url: '/hero/dish_placeholder_2.png',
    popup_cards: [
      { id: 'card-4', type: 'fresh', title: 'Farm Fresh', subtitle: '100% Organic Ingredients', delay: 0.2, position: 'top-left' },
      { id: 'card-5', type: 'chef', title: 'Chef Recommendation', subtitle: 'Artisanal Selection', delay: 0.4, position: 'bottom-right' }
    ],
    linked_menu_item: 'item-1',
    is_visible: true,
    display_order: 2,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'feat-3',
    title: 'Sweet Blossom Finale',
    subtitle: 'A delicate Levant honey nest encrusted in Aleppo pistachios',
    image_url: '/hero/dish_placeholder_3.png',
    popup_cards: [
      { id: 'card-6', type: 'trending', title: 'Trending Now', subtitle: 'Most Loved Dish', delay: 0.1, position: 'bottom-left' },
      { id: 'card-7', type: 'favorite', title: 'Customer Favorite', subtitle: 'Award Winning', delay: 0.3, position: 'top-right' }
    ],
    linked_menu_item: 'item-6',
    is_visible: true,
    display_order: 3,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
]

function seedIfEmpty() {
  if (typeof window === 'undefined') return
  
  const catsKey = 'vayqar_db_categories'
  if (!localStorage.getItem(catsKey) || JSON.parse(localStorage.getItem(catsKey) || '[]').length === 0) {
    localStorage.setItem(catsKey, JSON.stringify(SEED_CATEGORIES))
  }

  const itemsKey = 'vayqar_db_menu_items'
  if (!localStorage.getItem(itemsKey) || JSON.parse(localStorage.getItem(itemsKey) || '[]').length === 0) {
    localStorage.setItem(itemsKey, JSON.stringify(SEED_MENU_ITEMS))
  }

  const galleryKey = 'vayqar_db_gallery_images'
  if (!localStorage.getItem(galleryKey) || JSON.parse(localStorage.getItem(galleryKey) || '[]').length === 0) {
    localStorage.setItem(galleryKey, JSON.stringify(SEED_GALLERY_IMAGES))
  }

  const pagesKey = 'vayqar_db_custom_pages'
  if (!localStorage.getItem(pagesKey) || JSON.parse(localStorage.getItem(pagesKey) || '[]').length === 0) {
    localStorage.setItem(pagesKey, JSON.stringify(SEED_CUSTOM_PAGES))
  }

  const featKey = 'vayqar_db_featured_items'
  const storedFeat = localStorage.getItem(featKey)
  if (!storedFeat || JSON.parse(storedFeat || '[]').length === 0 || storedFeat.includes('unsplash.com')) {
    localStorage.setItem(featKey, JSON.stringify(SEED_FEATURED_ITEMS))
  }
}

// Initialize seeding on import if running offline
if (!isSupabaseConfigured()) {
  seedIfEmpty()
}

class MockQueryBuilder {
  private tableName: string
  private selects: string = '*'
  private selectOptions: any = {}
  private filters: Array<(item: any) => boolean> = []
  private orders: Array<{ column: string; ascending: boolean }> = []
  private limitVal: number | null = null
  private isSingle: boolean = false
  private mutationAction: (() => any) | null = null

  constructor(tableName: string) {
    this.tableName = tableName
  }

  private getData(): any[] {
    if (typeof window === 'undefined') return []
    const stored = localStorage.getItem(`vayqar_db_${this.tableName}`)
    return stored ? JSON.parse(stored) : []
  }

  private saveData(data: any[]) {
    if (typeof window !== 'undefined') {
      localStorage.setItem(`vayqar_db_${this.tableName}`, JSON.stringify(data))
    }
  }

  select(fields = '*', options = {}) {
    this.selects = fields
    this.selectOptions = options
    return this
  }

  eq(column: string, value: any) {
    this.filters.push((item) => item[column] === value)
    return this
  }

  neq(column: string, value: any) {
    this.filters.push((item) => item[column] !== value)
    return this
  }

  order(column: string, { ascending = true } = {}) {
    this.orders.push({ column, ascending })
    return this
  }

  limit(limitVal: number) {
    this.limitVal = limitVal
    return this
  }

  single() {
    this.isSingle = true
    return this
  }

  insert(data: any | any[]) {
    this.mutationAction = () => {
      const current = this.getData()
      const payload = Array.isArray(data) ? data : [data]
      const newItems = payload.map(item => {
        const createdItem = {
          id: item.id || Math.random().toString(36).substring(2, 15),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          ...item
        }

        if (this.tableName === 'categories' && createdItem.display_order === undefined) {
          createdItem.display_order = current.length + 1
        }

        if (this.tableName === 'custom_pages' && createdItem.page_order === undefined) {
          createdItem.page_order = current.length + 1
        }

        return createdItem
      })

      this.saveData([...current, ...newItems])

      // Push real-time premium notification mock trigger
      newItems.forEach(item => {
        if (this.tableName === 'orders') {
          const notifyKey = 'vayqar_db_notifications'
          const currentNotif = typeof window !== 'undefined' ? localStorage.getItem(notifyKey) : null
          const notifs = currentNotif ? JSON.parse(currentNotif) : []
          notifs.push({
            id: Math.random().toString(36).substring(2, 15),
            notification_type: 'new_order',
            message: `New luxury order of Rs. ${item.subtotal} received from ${item.customer_name}!`,
            is_read: false,
            created_at: new Date().toISOString()
          })
          if (typeof window !== 'undefined') localStorage.setItem(notifyKey, JSON.stringify(notifs))
        } else if (this.tableName === 'reservations') {
          const notifyKey = 'vayqar_db_notifications'
          const currentNotif = typeof window !== 'undefined' ? localStorage.getItem(notifyKey) : null
          const notifs = currentNotif ? JSON.parse(currentNotif) : []
          notifs.push({
            id: Math.random().toString(36).substring(2, 15),
            notification_type: 'reservation_request',
            message: `New reservation request for ${item.guest_count} guests from ${item.customer_name}!`,
            is_read: false,
            created_at: new Date().toISOString()
          })
          if (typeof window !== 'undefined') localStorage.setItem(notifyKey, JSON.stringify(notifs))
        }
      })

      return { data: Array.isArray(data) ? newItems : newItems[0], error: null }
    }
    return this
  }

  update(data: any) {
    this.mutationAction = () => {
      let current = this.getData()
      current = current.map(item => {
        const matches = this.filters.every(filter => filter(item))
        if (matches) {
          return {
            ...item,
            ...data,
            updated_at: new Date().toISOString()
          }
        }
        return item
      })
      this.saveData(current)
      return { data: null, error: null }
    }
    return this
  }

  delete() {
    this.mutationAction = () => {
      const current = this.getData()
      const remaining = current.filter(item => {
        const matches = this.filters.every(filter => filter(item))
        return !matches
      })
      this.saveData(remaining)
      return { data: null, error: null }
    }
    return this
  }

  async execute(): Promise<any> {
    await new Promise((resolve) => setTimeout(resolve, 50))

    if (this.mutationAction) {
      return this.mutationAction()
    }

    let list = this.getData()

    this.filters.forEach(filter => {
      list = list.filter(filter)
    })

    const exactCount = list.length
    if (this.selectOptions && this.selectOptions.head === true) {
      return {
        data: this.isSingle ? null : [],
        count: exactCount,
        error: null
      }
    }

    // Resolve relational joins (order_items -> menu_items(name))
    if (this.selects.includes('menu_items(')) {
      const menuItemsStored = typeof window !== 'undefined' ? localStorage.getItem('vayqar_db_menu_items') : null
      const menuItemsList = menuItemsStored ? JSON.parse(menuItemsStored) : []
      
      list = list.map(item => {
        const menuItemId = item.menu_item_id
        const menuItem = menuItemsList.find((m: any) => m.id === menuItemId)
        return {
          ...item,
          menu_items: menuItem ? { name: menuItem.name } : { name: 'Unknown Item' }
        }
      })
    }

    this.orders.forEach(({ column, ascending }) => {
      list.sort((a, b) => {
        const valA = a[column]
        const valB = b[column]
        if (valA < valB) return ascending ? -1 : 1
        if (valA > valB) return ascending ? 1 : -1
        return 0
      })
    })

    if (this.limitVal !== null) {
      list = list.slice(0, this.limitVal)
    }

    if (this.isSingle) {
      return {
        data: list.length > 0 ? list[0] : null,
        count: list.length > 0 ? 1 : 0,
        error: list.length > 0 ? null : { message: 'Not found', code: 'PGRST116' }
      }
    }

    return {
      data: list,
      count: exactCount,
      error: null
    }
  }

  then(onfulfilled?: (value: any) => any, onrejected?: (reason: any) => any) {
    return this.execute().then(onfulfilled, onrejected)
  }
}

// Storage bucket handler
class MockStorageBucket {
  private bucketName: string

  constructor(bucketName: string) {
    this.bucketName = bucketName
  }

  async upload(filePath: string, file: File) {
    return new Promise((resolve) => {
      try {
        const key = `vayqar_storage_${this.bucketName}_${filePath}`
        if (typeof window !== 'undefined') {
          const blobUrl = URL.createObjectURL(file)
          localStorage.setItem(key, blobUrl)
          resolve({ data: { path: filePath }, error: null })
        } else {
          resolve({ data: { path: filePath }, error: null })
        }
      } catch (err) {
        console.error('Storage mock error:', err)
        resolve({ data: { path: filePath }, error: null })
      }
    })
  }

  getPublicUrl(filePath: string) {
    const key = `vayqar_storage_${this.bucketName}_${filePath}`
    let publicUrl = ''
    if (typeof window !== 'undefined') {
      publicUrl = localStorage.getItem(key) || ''
    }
    if (!publicUrl || (!publicUrl.startsWith('blob:') && !publicUrl.startsWith('http'))) {
      // Fallback high-fidelity placeholder images if not found or invalid
      publicUrl = `https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=800`
    }
    return { data: { publicUrl } }
  }

  async remove(paths: string[]) {
    if (typeof window !== 'undefined') {
      paths.forEach(p => {
        const key = `vayqar_storage_${this.bucketName}_${p}`
        localStorage.removeItem(key)
      })
    }
    return { data: paths, error: null }
  }
}

const mockSupabaseClient = {
  from: (tableName: string) => {
    return new MockQueryBuilder(tableName)
  },
  auth: {
    getSession: async () => ({ data: { session: null }, error: null }),
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
    signOut: async () => ({ error: null })
  },
  storage: {
    from: (bucketName: string) => {
      return new MockStorageBucket(bucketName)
    }
  }
}

export const supabase = isSupabaseConfigured()
  ? (createClient<Database>(supabaseUrl, supabaseAnonKey) as any)
  : (mockSupabaseClient as any)


