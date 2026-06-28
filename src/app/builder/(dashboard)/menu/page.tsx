/* eslint-disable @next/next/no-img-element */
"use client"

import { useEffect, useState, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Plus, Trash2, Edit2, Loader2, Image as ImageIcon } from 'lucide-react'
import { toast } from 'sonner'
import { motion, type Variants } from 'framer-motion'

interface Category {
  id: string
  name: string
  slug: string
  display_order: number
}

interface MenuItem {
  id: string
  category_id: string
  name: string
  description: string | null
  price: number
  image_url: string | null
  availability: boolean
}

interface CustomPage {
  id: string
  title: string
  subtitle: string | null
  description: string
  type: 'intro' | 'category_intro' | 'items' | 'back_cover' | 'mandi'
  page_order: number
  layout_style?: 'left' | 'center' | 'right'
  image_url?: string | null
  category_id?: string | null
}

export default function BuilderMenuPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [menuItems, setMenuItems] = useState<MenuItem[]>([])
  const [customPages, setCustomPages] = useState<CustomPage[]>([])
  const [loading, setLoading] = useState(true)

  // Dialog states
  const [categoryOpen, setCategoryOpen] = useState(false)
  const [menuItemOpen, setMenuItemOpen] = useState(false)
  const [customPageOpen, setCustomPageOpen] = useState(false)

  // Form states
  const [categoryName, setCategoryName] = useState('')
  const [categoryOrder, setCategoryOrder] = useState(1)
  
  const [menuItemName, setMenuItemName] = useState('')
  const [menuItemDesc, setMenuItemDesc] = useState('')
  const [menuItemPrice, setMenuItemPrice] = useState('')
  const [menuItemCategory, setMenuItemCategory] = useState('')
  const [menuItemAvail, setMenuItemAvail] = useState(true)
  const [menuItemImage, setMenuItemImage] = useState<File | null>(null)
  const [uploadingImage, setUploadingImage] = useState(false)

  const [pageTitle, setPageTitle] = useState('')
  const [pageSubtitle, setPageSubtitle] = useState('')
  const [pageDescription, setPageDescription] = useState('')
  const [pageType, setPageType] = useState<'intro' | 'category_intro' | 'items' | 'back_cover' | 'mandi'>('intro')
  const [pageOrder, setPageOrder] = useState(1)
  const [pageLayout, setPageLayout] = useState<'left' | 'center' | 'right'>('center')
  const [pageImage, setPageImage] = useState<File | null>(null)
  const [pageCategoryId, setPageCategoryId] = useState('')
  const [menuItemPageId, setMenuItemPageId] = useState('')

  // Editing state
  const [editingMenuItem, setEditingMenuItem] = useState<MenuItem | null>(null)
  const [editingCustomPage, setEditingCustomPage] = useState<CustomPage | null>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)

  const fetchData = async () => {
    try {
      setLoading(true)
      const { data: cats, error: catsError } = await supabase
        .from('categories')
        .select('*')
        .order('display_order', { ascending: true })

      const { data: items, error: itemsError } = await supabase
        .from('menu_items')
        .select('*')

      const { data: pages, error: pagesError } = await supabase
        .from('custom_pages')
        .select('*')
        .order('page_order', { ascending: true })

      if (catsError || itemsError || pagesError) throw new Error('Failed to load menu details')

      setCategories(cats || [])
      setMenuItems(items || [])
      setCustomPages(pages || [])
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  // Create Category
  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!categoryName) return

    try {
      const slug = categoryName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')
      const { error } = await (supabase as any).from('categories').insert({
        name: categoryName,
        slug,
        display_order: categoryOrder
      })

      if (error) throw error

      toast.success('Category created successfully')
      setCategoryOpen(false)
      setCategoryName('')
      setCategoryOrder(1)
      fetchData()
    } catch (err: any) {
      toast.error(err.message)
    }
  }

  // Delete Category
  const handleDeleteCategory = async (id: string) => {
    if (!confirm('Are you sure you want to delete this category? This will delete all items in this category.')) return

    try {
      const { error } = await supabase.from('categories').delete().eq('id', id)
      if (error) throw error
      toast.success('Category deleted successfully')
      fetchData()
    } catch (err: any) {
      toast.error(err.message)
    }
  }

  // Upload image and get URL
  const uploadImage = async (file: File): Promise<string | null> => {
    try {
      setUploadingImage(true)
      const fileExt = file.name.split('.').pop()
      const fileName = `${Math.random().toString(36).substring(2, 15)}.${fileExt}`
      const filePath = `menu/${fileName}`

      const { error: uploadError } = await supabase.storage
        .from('menu-images')
        .upload(filePath, file)

      if (uploadError) throw uploadError

      const { data } = supabase.storage
        .from('menu-images')
        .getPublicUrl(filePath)

      return data.publicUrl
    } catch (err: any) {
      console.error(err)
      toast.error('Image upload failed')
      return null
    } finally {
      setUploadingImage(false)
    }
  }

  // Create / Edit Menu Item
  const handleSaveMenuItem = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!menuItemName || !menuItemPrice || !menuItemCategory) {
      toast.error('Please fill all required fields')
      return
    }

    try {
      let imageUrl = editingMenuItem?.image_url || null

      if (menuItemImage) {
        const uploadedUrl = await uploadImage(menuItemImage)
        if (uploadedUrl) imageUrl = uploadedUrl
      }

      const itemPayload = {
        name: menuItemName,
        description: menuItemDesc || null,
        price: parseFloat(menuItemPrice),
        category_id: menuItemCategory,
        availability: menuItemAvail,
        image_url: imageUrl,
        page_id: menuItemPageId || null
      }

      if (editingMenuItem) {
        // Edit mode
        const { error } = await (supabase as any)
          .from('menu_items')
          .update(itemPayload)
          .eq('id', editingMenuItem.id)

        if (error) throw error
        toast.success('Menu item updated successfully')
      } else {
        // Create mode
        const { error } = await (supabase as any)
          .from('menu_items')
          .insert(itemPayload)

        if (error) throw error
        toast.success('Menu item created successfully')
      }

      setMenuItemOpen(false)
      resetMenuItemForm()
      fetchData()
    } catch (err: any) {
      toast.error(err.message)
    }
  }

  const handleEditClick = (item: MenuItem) => {
    setEditingMenuItem(item)
    setMenuItemName(item.name)
    setMenuItemDesc(item.description || '')
    setMenuItemPrice(item.price.toString())
    setMenuItemCategory(item.category_id)
    setMenuItemAvail(item.availability)
    setMenuItemPageId((item as any).page_id || '')
    setMenuItemOpen(true)
  }

  const resetMenuItemForm = () => {
    setEditingMenuItem(null)
    setMenuItemName('')
    setMenuItemDesc('')
    setMenuItemPrice('')
    setMenuItemCategory('')
    setMenuItemAvail(true)
    setMenuItemImage(null)
    setMenuItemPageId('')
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  // Delete Menu Item
  const handleDeleteMenuItem = async (id: string) => {
    if (!confirm('Are you sure you want to delete this menu item?')) return

    try {
      const { error } = await supabase.from('menu_items').delete().eq('id', id)
      if (error) throw error
      toast.success('Menu item deleted successfully')
      fetchData()
    } catch (err: any) {
      toast.error(err.message)
    }
  }

  // Create / Edit Custom Page
  const handleSaveCustomPage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!pageTitle || !pageDescription) {
      toast.error('Please fill all required fields')
      return
    }

    try {
      let imageUrl = editingCustomPage?.image_url || null

      if (pageImage) {
        const uploadedUrl = await uploadImage(pageImage)
        if (uploadedUrl) imageUrl = uploadedUrl
      }

      const pagePayload = {
        title: pageTitle,
        subtitle: pageSubtitle || null,
        description: pageDescription,
        type: pageType,
        page_order: pageOrder,
        layout_style: pageLayout,
        image_url: imageUrl,
        category_id: (pageType === 'category_intro' || pageType === 'items') ? (pageCategoryId || null) : null
      }

      if (editingCustomPage) {
        // Edit mode
        const { error } = await (supabase as any)
          .from('custom_pages')
          .update(pagePayload)
          .eq('id', editingCustomPage.id)

        if (error) throw error
        toast.success('Book page updated successfully')
      } else {
        // Create mode
        const { error } = await (supabase as any)
          .from('custom_pages')
          .insert(pagePayload)

        if (error) throw error
        toast.success('Book page created successfully')
      }

      setCustomPageOpen(false)
      resetCustomPageForm()
      fetchData()
    } catch (err: any) {
      toast.error(err.message)
    }
  }

  const handleEditCustomPageClick = (page: CustomPage) => {
    setEditingCustomPage(page)
    setPageTitle(page.title)
    setPageSubtitle(page.subtitle || '')
    setPageDescription(page.description)
    setPageType(page.type)
    setPageOrder(page.page_order)
    setPageLayout(page.layout_style || 'center')
    setPageCategoryId(page.category_id || '')
    setPageImage(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
    setCustomPageOpen(true)
  }

  const resetCustomPageForm = () => {
    setEditingCustomPage(null)
    setPageTitle('')
    setPageSubtitle('')
    setPageDescription('')
    setPageType('intro')
    setPageOrder(1)
    setPageLayout('center')
    setPageCategoryId('')
    setPageImage(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  // Delete Custom Page
  const handleDeleteCustomPage = async (id: string) => {
    if (!confirm('Are you sure you want to delete this storytelling book page?')) return

    try {
      const { error } = await supabase.from('custom_pages').delete().eq('id', id)
      if (error) throw error
      toast.success('Book page deleted successfully')
      fetchData()
    } catch (err: any) {
      toast.error(err.message)
    }
  }

  if (loading && categories.length === 0) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-neutral-500" />
      </div>
    )
  }

  const container: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  }

  const itemAnim: Variants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } }
  }

  return (
    <motion.div 
      className="p-8 max-w-7xl mx-auto space-y-8"
      variants={container}
      initial="hidden"
      animate="show"
    >
      <motion.div variants={itemAnim} className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Menu Builder</h1>
          <p className="text-neutral-400 mt-1">Manage food categories and dynamic menu offerings.</p>
        </div>
      </motion.div>

      <motion.div variants={itemAnim}>
        <Tabs defaultValue="items" className="space-y-6">
        <TabsList className="bg-muted border border-border text-muted-foreground">
          <TabsTrigger value="items" className="data-[state=active]:bg-background data-[state=active]:text-foreground">Menu Items</TabsTrigger>
          <TabsTrigger value="categories" className="data-[state=active]:bg-background data-[state=active]:text-foreground">Categories</TabsTrigger>
          <TabsTrigger value="pages" className="data-[state=active]:bg-background data-[state=active]:text-foreground">Book Pages</TabsTrigger>
        </TabsList>

        {/* Menu Items Tab */}
        <TabsContent value="items" className="space-y-4 outline-none">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">All Menu Items</h2>
            <Dialog open={menuItemOpen} onOpenChange={(open) => {
              setMenuItemOpen(open)
              if (!open) resetMenuItemForm()
            }}>
              <DialogTrigger asChild>
                <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                  <Plus className="h-4 w-4 mr-2" /> Add Menu Item
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-background border border-border text-foreground max-w-lg">
                <DialogHeader>
                  <DialogTitle>{editingMenuItem ? 'Edit Menu Item' : 'Add New Menu Item'}</DialogTitle>
                  <DialogDescription className="text-muted-foreground">
                    Fill in the details to publish a new plate on your premium menu.
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSaveMenuItem} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="item-name">Name *</Label>
                    <Input 
                      id="item-name" 
                      value={menuItemName} 
                      onChange={e => setMenuItemName(e.target.value)} 
                      required 
                      className="bg-neutral-800 border-neutral-700 focus-visible:ring-neutral-600"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="item-desc">Description</Label>
                    <Input 
                      id="item-desc" 
                      value={menuItemDesc} 
                      onChange={e => setMenuItemDesc(e.target.value)} 
                      className="bg-neutral-800 border-neutral-700 focus-visible:ring-neutral-600"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="item-price">Price (Rs.) *</Label>
                      <Input 
                        id="item-price" 
                        type="number" 
                        step="0.01" 
                        value={menuItemPrice} 
                        onChange={e => setMenuItemPrice(e.target.value)} 
                        required 
                        className="bg-neutral-800 border-neutral-700 focus-visible:ring-neutral-600"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="item-category">Category *</Label>
                      <select 
                        id="item-category" 
                        value={menuItemCategory} 
                        onChange={e => setMenuItemCategory(e.target.value)} 
                        required
                        className="w-full rounded-md border border-neutral-700 bg-neutral-800 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-neutral-600"
                      >
                        <option value="">Select Category</option>
                        {categories.map(c => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="item-image">Item Image</Label>
                    <div className="flex gap-4 items-center">
                      <Input 
                        id="item-image" 
                        type="file" 
                        accept="image/*"
                        ref={fileInputRef}
                        onChange={e => setMenuItemImage(e.target.files?.[0] || null)}
                        className="bg-neutral-800 border-neutral-700 focus-visible:ring-neutral-600"
                      />
                      {editingMenuItem?.image_url && !menuItemImage && (
                        <img src={editingMenuItem.image_url} alt="Current" className="h-10 w-10 object-cover rounded border border-neutral-700" />
                      )}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="item-page">Target Book Page <span className="text-muted-foreground text-xs">(Optional — links item to a specific items page in the book)</span></Label>
                    <select
                      id="item-page"
                      value={menuItemPageId}
                      onChange={e => setMenuItemPageId(e.target.value)}
                      className="w-full rounded-md border border-neutral-700 bg-neutral-800 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-neutral-600"
                    >
                      <option value="">Auto-assign by Category</option>
                      {customPages.filter(p => p.type === 'items').map(p => (
                        <option key={p.id} value={p.id}>{p.title} (Order #{p.page_order})</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-center gap-2 pt-2">
                    <input 
                      type="checkbox" 
                      id="item-avail" 
                      checked={menuItemAvail} 
                      onChange={e => setMenuItemAvail(e.target.checked)} 
                      className="rounded bg-neutral-800 border-neutral-700 accent-neutral-600 h-4 w-4"
                    />
                    <Label htmlFor="item-avail" className="cursor-pointer">Available for order</Label>
                  </div>
                  <DialogFooter className="pt-4">
                    <Button type="submit" disabled={uploadingImage} className="w-full sm:w-auto">
                      {uploadingImage ? 'Uploading Image...' : editingMenuItem ? 'Save Changes' : 'Publish Item'}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <Card className="bg-card/60 backdrop-blur-md border-border text-card-foreground shadow-xl">
            <CardContent className="pt-6">
              {menuItems.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No menu items created yet.</p>
              ) : (
                <Table>
                  <TableHeader className="border-border">
                    <TableRow className="border-border hover:bg-muted/50">
                      <TableHead className="w-[80px] text-muted-foreground">Photo</TableHead>
                      <TableHead className="text-muted-foreground">Name</TableHead>
                      <TableHead className="text-muted-foreground">Category</TableHead>
                      <TableHead className="text-muted-foreground">Price</TableHead>
                      <TableHead className="text-muted-foreground">Status</TableHead>
                      <TableHead className="text-right text-muted-foreground">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {menuItems.map((item) => {
                      const category = categories.find(c => c.id === item.category_id)
                      return (
                        <TableRow key={item.id} className="border-border hover:bg-muted/30">
                          <TableCell>
                            {item.image_url ? (
                              <img src={item.image_url} alt={item.name} className="h-10 w-10 object-cover rounded border border-neutral-800" />
                            ) : (
                              <div className="h-10 w-10 bg-neutral-800 flex items-center justify-center rounded border border-neutral-700">
                                <ImageIcon className="h-4 w-4 text-neutral-500" />
                              </div>
                            )}
                          </TableCell>
                          <TableCell className="font-medium">
                            <div>{item.name}</div>
                            <div className="text-xs text-neutral-500 line-clamp-1 max-w-sm">{item.description}</div>
                          </TableCell>
                          <TableCell>{category?.name || 'Unknown'}</TableCell>
                          <TableCell className="font-semibold">Rs. {item.price.toFixed(2)}</TableCell>
                          <TableCell>
                            <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                              item.availability ? 'bg-emerald-500/10 text-emerald-400' : 'bg-neutral-500/10 text-neutral-400'
                            }`}>
                              {item.availability ? 'Available' : 'Unavailable'}
                            </span>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button variant="ghost" size="icon" onClick={() => handleEditClick(item)} className="hover:bg-neutral-800 text-neutral-400 hover:text-white">
                                <Edit2 className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="icon" onClick={() => handleDeleteMenuItem(item.id)} className="hover:bg-red-500/10 text-neutral-400 hover:text-red-400">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Categories Tab */}
        <TabsContent value="categories" className="space-y-4 outline-none">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Menu Categories</h2>
            <Dialog open={categoryOpen} onOpenChange={setCategoryOpen}>
              <DialogTrigger asChild>
                <Button className="bg-white text-black hover:bg-neutral-200">
                  <Plus className="h-4 w-4 mr-2" /> Add Category
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-neutral-900 border border-neutral-800 text-white">
                <DialogHeader>
                  <DialogTitle>Add New Category</DialogTitle>
                  <DialogDescription className="text-neutral-400">
                    Create a culinary section (e.g. Appetizers, Mains, Cocktails).
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleCreateCategory} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="cat-name">Category Name *</Label>
                    <Input 
                      id="cat-name" 
                      value={categoryName} 
                      onChange={e => setCategoryName(e.target.value)} 
                      placeholder="e.g., Signature Main Courses"
                      required 
                      className="bg-neutral-800 border-neutral-700 focus-visible:ring-neutral-600"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cat-order">Display Order (Sorting)</Label>
                    <Input 
                      id="cat-order" 
                      type="number"
                      value={categoryOrder} 
                      onChange={e => setCategoryOrder(parseInt(e.target.value) || 1)} 
                      required 
                      className="bg-neutral-800 border-neutral-700 focus-visible:ring-neutral-600"
                    />
                  </div>
                  <DialogFooter className="pt-4">
                    <Button type="submit" className="w-full sm:w-auto">
                      Create Category
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <Card className="bg-card/60 backdrop-blur-md border-border text-card-foreground shadow-xl">
            <CardContent className="pt-6">
              {categories.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No categories created yet.</p>
              ) : (
                <Table>
                  <TableHeader className="border-border">
                    <TableRow className="border-border hover:bg-muted/50">
                      <TableHead className="text-muted-foreground">Name</TableHead>
                      <TableHead className="text-muted-foreground">Slug</TableHead>
                      <TableHead className="text-muted-foreground">Order</TableHead>
                      <TableHead className="text-right text-muted-foreground">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {categories.map((cat) => (
                      <TableRow key={cat.id} className="border-border hover:bg-muted/30">
                        <TableCell className="font-medium">{cat.name}</TableCell>
                        <TableCell className="font-mono text-xs text-neutral-400">{cat.slug}</TableCell>
                        <TableCell>{cat.display_order}</TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="icon" onClick={() => handleDeleteCategory(cat.id)} className="hover:bg-red-500/10 text-neutral-400 hover:text-red-400">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Book Pages Tab */}
        <TabsContent value="pages" className="space-y-4 outline-none">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-xl font-semibold">Storytelling Book Pages</h2>
              <p className="text-sm text-muted-foreground">Manage the dynamic introduction stories and closing cover of your digital menu book.</p>
            </div>
            <Dialog open={customPageOpen} onOpenChange={(open) => {
              setCustomPageOpen(open)
              if (!open) resetCustomPageForm()
            }}>
              <DialogTrigger asChild>
                <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                  <Plus className="h-4 w-4 mr-2" /> Add Story Page
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-background border border-border text-foreground max-w-lg max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>{editingCustomPage ? 'Edit Story Page' : 'Add New Story Page'}</DialogTitle>
                  <DialogDescription className="text-muted-foreground">
                    Create or update a storytelling page in your premium physical-digital menu book.
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSaveCustomPage} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="page-title">Page Title *</Label>
                    <Input 
                      id="page-title" 
                      value={pageTitle} 
                      onChange={e => setPageTitle(e.target.value)} 
                      placeholder="e.g., The Art of Vayqar"
                      required 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="page-subtitle">Subtitle</Label>
                    <Input 
                      id="page-subtitle" 
                      value={pageSubtitle} 
                      onChange={e => setPageSubtitle(e.target.value)} 
                      placeholder="e.g., A Culinary Odyssey of the Levant"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="page-desc">Description (Narrative) *</Label>
                    <textarea 
                      id="page-desc" 
                      value={pageDescription} 
                      onChange={e => setPageDescription(e.target.value)} 
                      placeholder="Enter the luxurious story or description for this page..."
                      required
                      rows={4}
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-ring text-foreground"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="page-type">Page Type *</Label>
                      <select 
                        id="page-type" 
                        value={pageType} 
                        onChange={e => setPageType(e.target.value as 'intro' | 'category_intro' | 'items' | 'back_cover' | 'mandi')} 
                        required
                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
                      >
                        <option value="intro">Introduction Page</option>
                        <option value="category_intro">Category Welcome Page</option>
                        <option value="items">Menu Items Page</option>
                        <option value="back_cover">Back Cover Page</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="page-layout">Heading Alignment</Label>
                      <select 
                        id="page-layout" 
                        value={pageLayout} 
                        onChange={e => setPageLayout(e.target.value as 'left' | 'center' | 'right')} 
                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
                      >
                        <option value="center">Center</option>
                        <option value="left">Align Left</option>
                        <option value="right">Align Right</option>
                      </select>
                    </div>
                  </div>

                  {(pageType === 'category_intro' || pageType === 'items') && (
                    <div className="space-y-2">
                      <Label htmlFor="page-category">Linked Category <span className="text-muted-foreground text-xs">(Required for items/category pages)</span></Label>
                      <select
                        id="page-category"
                        value={pageCategoryId}
                        onChange={e => setPageCategoryId(e.target.value)}
                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
                      >
                        <option value="">Select a Category</option>
                        {categories.map(c => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="page-image">Featured Image (Optional)</Label>
                    <div className="flex gap-4 items-center">
                      <Input 
                        id="page-image" 
                        type="file" 
                        accept="image/*"
                        ref={fileInputRef}
                        onChange={e => setPageImage(e.target.files?.[0] || null)}
                      />
                      {editingCustomPage?.image_url && !pageImage && (
                        <img src={editingCustomPage.image_url} alt="Current" className="h-10 w-10 object-cover rounded border border-border" />
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="page-order">Display Order (Page Order) *</Label>
                    <Input 
                      id="page-order" 
                      type="number"
                      value={pageOrder} 
                      onChange={e => setPageOrder(parseInt(e.target.value) || 1)} 
                      required 
                    />
                  </div>
                  <DialogFooter className="pt-4">
                    <Button type="submit" disabled={uploadingImage} className="w-full sm:w-auto">
                      {uploadingImage ? 'Uploading Image...' : editingCustomPage ? 'Save Changes' : 'Create Page'}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <Card className="bg-card/60 backdrop-blur-md border-border text-card-foreground shadow-xl">
            <CardContent className="pt-6">
              {customPages.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No custom storytelling pages created yet.</p>
              ) : (
                <Table>
                  <TableHeader className="border-border">
                    <TableRow className="border-border hover:bg-muted/50">
                      <TableHead className="w-[60px] text-muted-foreground">Order</TableHead>
                      <TableHead className="text-muted-foreground">Title</TableHead>
                      <TableHead className="text-muted-foreground">Subtitle</TableHead>
                      <TableHead className="text-muted-foreground">Type</TableHead>
                      <TableHead className="text-muted-foreground">Layout</TableHead>
                      <TableHead className="text-right text-muted-foreground">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {customPages.map((page) => (
                      <TableRow key={page.id} className="border-border hover:bg-muted/30">
                        <TableCell className="font-mono text-muted-foreground">{page.page_order}</TableCell>
                        <TableCell className="font-medium">
                          {page.title}
                          {page.image_url && <ImageIcon className="inline-block h-3 w-3 ml-2 text-ring" />}
                        </TableCell>
                        <TableCell className="text-muted-foreground">{page.subtitle || 'N/A'}</TableCell>
                        <TableCell>
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                            page.type === 'back_cover' ? 'bg-amber-500/10 text-amber-500'
                            : page.type === 'items' ? 'bg-emerald-500/10 text-emerald-400'
                            : page.type === 'category_intro' ? 'bg-purple-500/10 text-purple-400'
                            : 'bg-blue-500/10 text-blue-500'
                          }`}>
                            {page.type === 'back_cover' ? 'Back Cover'
                              : page.type === 'items' ? 'Items Page'
                              : page.type === 'category_intro' ? 'Category Welcome'
                              : 'Introduction'}
                          </span>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground capitalize">
                          {page.layout_style || 'center'}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button variant="ghost" size="icon" onClick={() => handleEditCustomPageClick(page)} className="hover:bg-neutral-800 text-neutral-400 hover:text-white">
                              <Edit2 className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => handleDeleteCustomPage(page.id)} className="hover:bg-red-500/10 text-neutral-400 hover:text-red-400">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        </Tabs>
      </motion.div>
    </motion.div>
  )
}
