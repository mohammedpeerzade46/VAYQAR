/* eslint-disable @next/next/no-img-element */
"use client"

import { useEffect, useState, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { 
  Plus, 
  Trash2, 
  Edit2, 
  Loader2, 
  Image as ImageIcon, 
  ArrowUp, 
  ArrowDown, 
  Eye, 
  EyeOff, 
  Sparkles, 
  Star, 
  Heart, 
  Flame, 
  Leaf, 
  Utensils 
} from 'lucide-react'
import { toast } from 'sonner'
import { motion } from 'framer-motion'

interface PopupCard {
  id: string
  type: 'rating' | 'chef' | 'fresh' | 'trending' | 'favorite'
  title: string
  subtitle: string
  delay: number
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'middle-right'
}

interface FeaturedItem {
  id: string
  title: string
  subtitle: string
  image_url: string
  popup_cards: PopupCard[]
  linked_menu_item: string | null
  is_visible: boolean
  display_order: number
  created_at?: string
  updated_at?: string
}

interface MenuItem {
  id: string
  name: string
  price: number
}

export default function BuilderLandingPage() {
  const [featuredItems, setFeaturedItems] = useState<FeaturedItem[]>([])
  const [menuItems, setMenuItems] = useState<MenuItem[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)

  // Edit / Form States
  const [editingItem, setEditingItem] = useState<FeaturedItem | null>(null)
  const [title, setTitle] = useState('')
  const [subtitle, setSubtitle] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [linkedMenuItem, setLinkedMenuItem] = useState('')
  const [isVisible, setIsVisible] = useState(true)
  
  // Custom Dynamic Popup Cards State
  const [popupCards, setPopupCards] = useState<PopupCard[]>([])
  const [newCardType, setNewCardType] = useState<PopupCard['type']>('rating')
  const [newCardTitle, setNewCardTitle] = useState('')
  const [newCardSubtitle, setNewCardSubtitle] = useState('')
  const [newCardPos, setNewCardPos] = useState<PopupCard['position']>('top-right')
  const [newCardDelay, setNewCardDelay] = useState(0.2)

  const fileInputRef = useRef<HTMLInputElement>(null)

  const fetchData = async () => {
    try {
      setLoading(true)
      
      const { data: featData, error: featError } = await supabase
        .from('featured_items')
        .select('*')
        .order('display_order', { ascending: true })

      const { data: menuData } = await supabase
        .from('menu_items')
        .select('id, name, price')
        .eq('availability', true)

      if (featError) throw featError
      
      setFeaturedItems(featData || [])
      setMenuItems(menuData || [])
    } catch (err: any) {
      console.error(err)
      toast.error('Failed to load builder details: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const resetForm = () => {
    setEditingItem(null)
    setTitle('')
    setSubtitle('')
    setImageUrl('')
    setLinkedMenuItem('')
    setIsVisible(true)
    setPopupCards([
      { id: 'card-1', type: 'rating', title: '4.9/5 Rating', subtitle: 'From 2K+ reviews', delay: 0.1, position: 'top-right' },
      { id: 'card-2', type: 'chef', title: "Chef's Choice", subtitle: 'Signature Creation', delay: 0.3, position: 'middle-right' }
    ])
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const startEdit = (item: FeaturedItem) => {
    setEditingItem(item)
    setTitle(item.title)
    setSubtitle(item.subtitle)
    setImageUrl(item.image_url)
    setLinkedMenuItem(item.linked_menu_item || '')
    setIsVisible(item.is_visible)
    setPopupCards(item.popup_cards || [])
  }

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      setUploadingImage(true)
      const fileExt = file.name.split('.').pop()
      const fileName = `${Math.random().toString(36).substring(2, 15)}.${fileExt}`
      const filePath = `hero/${fileName}`

      const { error: uploadError } = await supabase.storage
        .from('hero-images')
        .upload(filePath, file)

      if (uploadError) throw uploadError

      const { data: publicUrlData } = supabase.storage
        .from('hero-images')
        .getPublicUrl(filePath)

      setImageUrl(publicUrlData.publicUrl)
      toast.success('Hero image uploaded successfully')
    } catch (err: any) {
      console.error(err)
      toast.error('Failed to upload image: ' + err.message)
    } finally {
      setUploadingImage(false)
    }
  }

  const addPopupCard = () => {
    if (!newCardTitle) {
      toast.error('Card title is required')
      return
    }
    const newCard: PopupCard = {
      id: Math.random().toString(36).substring(2, 9),
      type: newCardType,
      title: newCardTitle,
      subtitle: newCardSubtitle,
      position: newCardPos,
      delay: newCardDelay
    }
    setPopupCards([...popupCards, newCard])
    setNewCardTitle('')
    setNewCardSubtitle('')
    setNewCardDelay(parseFloat((newCardDelay + 0.2).toFixed(1)))
    toast.success('Custom popup card added')
  }

  const removePopupCard = (id: string) => {
    setPopupCards(popupCards.filter(c => c.id !== id))
    toast.info('Popup card removed')
  }

  const handleSaveSlide = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title || !imageUrl) {
      toast.error('Title and Image are required')
      return
    }

    try {
      setSaving(true)

      const payload = {
        title,
        subtitle,
        image_url: imageUrl,
        popup_cards: popupCards,
        linked_menu_item: linkedMenuItem || null,
        is_visible: isVisible,
        display_order: editingItem ? editingItem.display_order : featuredItems.length + 1
      }

      if (editingItem) {
        const { error } = await supabase
          .from('featured_items')
          .update(payload as any)
          .eq('id', editingItem.id)

        if (error) throw error
        toast.success('Featured item updated successfully')
      } else {
        const { error } = await supabase
          .from('featured_items')
          .insert(payload as any)

        if (error) throw error
        toast.success('Featured item created successfully')
      }

      resetForm()
      fetchData()
    } catch (err: any) {
      console.error(err)
      toast.error('Failed to save slide: ' + err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteSlide = async (id: string, imgUrl: string) => {
    if (!confirm('Are you sure you want to remove this featured item from landing slider?')) return

    try {
      const pathParts = imgUrl.split('/hero-images/')
      if (pathParts.length > 1) {
        const filePath = pathParts[1]
        await supabase.storage.from('hero-images').remove([filePath])
      }

      const { error } = await supabase
        .from('featured_items')
        .delete()
        .eq('id', id)

      if (error) throw error
      
      toast.success('Featured item deleted successfully')
      fetchData()
    } catch (err: any) {
      console.error(err)
      toast.error('Failed to delete item: ' + err.message)
    }
  }

  const toggleVisibility = async (item: FeaturedItem) => {
    try {
      const { error } = await supabase
        .from('featured_items')
        .update({ is_visible: !item.is_visible } as any)
        .eq('id', item.id)

      if (error) throw error
      toast.success(`${item.title} visibility updated`)
      fetchData()
    } catch (err: any) {
      console.error(err)
      toast.error('Failed to toggle visibility: ' + err.message)
    }
  }

  const handleMoveOrder = async (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return
    if (direction === 'down' && index === featuredItems.length - 1) return

    try {
      const targetIndex = direction === 'up' ? index - 1 : index + 1
      const itemA = featuredItems[index]
      const itemB = featuredItems[targetIndex]

      const orderA = itemA.display_order
      const orderB = itemB.display_order

      const { error: errA } = await supabase
        .from('featured_items')
        .update({ display_order: orderB } as any)
        .eq('id', itemA.id)

      const { error: errB } = await supabase
        .from('featured_items')
        .update({ display_order: orderA } as any)
        .eq('id', itemB.id)

      if (errA || errB) throw new Error('Swap failed')

      toast.success('Display order swapped successfully')
      fetchData()
    } catch (err: any) {
      console.error(err)
      toast.error('Failed to reorder: ' + err.message)
    }
  }

  const getCardIcon = (type: PopupCard['type']) => {
    switch (type) {
      case 'rating':   return <Star     className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
      case 'chef':     return <Utensils className="h-3.5 w-3.5 text-[#FF8A00]" />
      case 'fresh':    return <Leaf     className="h-3.5 w-3.5 text-emerald-500" />
      case 'trending': return <Flame    className="h-3.5 w-3.5 text-red-500" />
      case 'favorite': return <Heart    className="h-3.5 w-3.5 text-rose-500 fill-rose-500" />
    }
  }

  if (loading && featuredItems.length === 0) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#FF8A00]" />
      </div>
    )
  }

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-8 transition-colors duration-500">

      {/* ── Page Header ─────────────────────────────────────── */}
      <div className="flex flex-wrap gap-4 justify-between items-start border-b border-black/[0.07] dark:border-white/[0.07] pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <div className="h-8 w-8 rounded-lg bg-[#FF8A00]/10 dark:bg-[#FF8A00]/[0.08] flex items-center justify-center">
              <Sparkles className="h-4 w-4 text-[#FF8A00]" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-50 font-heading">
              Landing Page Builder
            </h1>
          </div>
          <p className="text-neutral-500 dark:text-neutral-400 text-sm font-light leading-relaxed">
            Create high-end cinematic sliders, floating popup badges, and deep-links to your menu items.
          </p>
        </div>
        {editingItem && (
          <Button
            onClick={resetForm}
            variant="outline"
            className="border-black/[0.08] dark:border-white/[0.08] text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white hover:bg-black/[0.04] dark:hover:bg-white/[0.04] rounded-xl text-xs font-semibold px-5 py-2 h-auto cursor-pointer"
          >
            ✕ Cancel Edit
          </Button>
        )}
      </div>

      <div className="grid gap-8 lg:grid-cols-12 items-start">

        {/* ── Left: Active Slides List (5 cols) ───────────────── */}
        <div className="lg:col-span-5 space-y-5">
          <Card className="bg-white dark:bg-[#181818] border border-black/[0.07] dark:border-white/[0.06] rounded-2xl shadow-[0_2px_12px_rgba(0,0,0,0.04)] dark:shadow-[0_2px_20px_rgba(0,0,0,0.3)] overflow-hidden transition-colors duration-500">
            <CardHeader className="border-b border-black/[0.06] dark:border-white/[0.06] bg-neutral-50/60 dark:bg-black/[0.06] px-6 py-5">
              <CardTitle className="text-sm font-semibold font-heading tracking-wide text-neutral-800 dark:text-neutral-100">
                Active Slides Showcase
              </CardTitle>
              <CardDescription className="text-neutral-500 dark:text-neutral-400 text-xs font-light mt-0.5 leading-relaxed">
                Reorder or modify published showcase dishes on the landing.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              {featuredItems.length === 0 ? (
                <div className="text-center py-14 border-2 border-dashed border-black/[0.06] dark:border-white/[0.06] rounded-xl bg-neutral-50/30 dark:bg-neutral-900/10">
                  <ImageIcon className="h-9 w-9 mx-auto mb-2.5 text-neutral-300 dark:text-neutral-600" />
                  <p className="text-xs text-neutral-400 dark:text-neutral-500 font-light">No slider items yet — add one on the right.</p>
                </div>
              ) : (
                featuredItems.map((item, idx) => (
                  <div
                    key={item.id}
                    className={`flex gap-3.5 p-3.5 items-center rounded-xl border transition-all duration-300 ${
                      editingItem?.id === item.id
                        ? 'border-[#FF8A00]/60 bg-[#FF8A00]/[0.02] dark:bg-[#FF8A00]/[0.01] shadow-[0_0_0_3px_rgba(255,138,0,0.06)]'
                        : 'border-black/[0.06] dark:border-white/[0.06] bg-[#F8F6F3]/40 dark:bg-[#1F1F1F]/40 hover:border-[#FF8A00]/30 dark:hover:border-[#FF8A00]/30'
                    }`}
                  >
                    {/* Thumbnail */}
                    <div className="relative h-14 w-14 rounded-xl shrink-0 bg-[#F5F2EC] dark:bg-[#121212] border border-black/[0.06] dark:border-white/[0.06] flex items-center justify-center p-1 overflow-hidden">
                      {item.image_url ? (
                        <img src={item.image_url} alt={item.title} className="h-full w-full object-contain drop-shadow-sm" />
                      ) : (
                        <ImageIcon className="h-5 w-5 text-neutral-400" />
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-xs truncate text-neutral-900 dark:text-neutral-100 leading-snug">{item.title}</h3>
                      <p className="text-[10px] text-neutral-500 dark:text-neutral-400 truncate leading-snug mt-0.5 font-light">{item.subtitle}</p>
                      <div className="flex items-center gap-1.5 mt-2">
                        <span className="text-[9px] px-2 py-0.5 rounded-full bg-black/[0.04] dark:bg-white/[0.04] border border-black/[0.05] dark:border-white/[0.05] text-neutral-500 dark:text-neutral-400 font-medium">
                          #{item.display_order}
                        </span>
                        <span className="text-[9px] px-2 py-0.5 rounded-full bg-[#FF8A00]/10 text-[#FF8A00] font-semibold">
                          {item.popup_cards?.length || 0} cards
                        </span>
                        {!item.is_visible && (
                          <span className="text-[9px] px-2 py-0.5 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-400 dark:text-neutral-500 font-medium">
                            hidden
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col gap-1.5 items-end shrink-0">
                      {/* Reorder */}
                      <div className="flex gap-0.5 p-0.5 rounded-lg bg-black/[0.04] dark:bg-white/[0.04] border border-black/[0.04] dark:border-white/[0.04]">
                        <Button
                          variant="ghost" size="icon"
                          disabled={idx === 0}
                          onClick={() => handleMoveOrder(idx, 'up')}
                          className="h-6 w-6 rounded-md text-neutral-500 dark:text-neutral-400 hover:text-[#FF8A00] hover:bg-white dark:hover:bg-[#181818] disabled:opacity-20 cursor-pointer shadow-none"
                        >
                          <ArrowUp className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="ghost" size="icon"
                          disabled={idx === featuredItems.length - 1}
                          onClick={() => handleMoveOrder(idx, 'down')}
                          className="h-6 w-6 rounded-md text-neutral-500 dark:text-neutral-400 hover:text-[#FF8A00] hover:bg-white dark:hover:bg-[#181818] disabled:opacity-20 cursor-pointer shadow-none"
                        >
                          <ArrowDown className="h-3 w-3" />
                        </Button>
                      </div>
                      {/* Controls */}
                      <div className="flex gap-1">
                        <Button
                          variant="ghost" size="icon"
                          onClick={() => toggleVisibility(item)}
                          className="h-7 w-7 rounded-lg bg-black/[0.04] dark:bg-white/[0.04] hover:bg-black/[0.08] dark:hover:bg-white/[0.08] cursor-pointer"
                        >
                          {item.is_visible
                            ? <Eye className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                            : <EyeOff className="h-3.5 w-3.5 text-neutral-400" />
                          }
                        </Button>
                        <Button
                          variant="ghost" size="icon"
                          onClick={() => startEdit(item)}
                          className="h-7 w-7 rounded-lg bg-black/[0.04] dark:bg-white/[0.04] hover:bg-black/[0.08] dark:hover:bg-white/[0.08] text-[#FF8A00] cursor-pointer"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost" size="icon"
                          onClick={() => handleDeleteSlide(item.id, item.image_url)}
                          className="h-7 w-7 rounded-lg bg-black/[0.04] dark:bg-white/[0.04] hover:bg-red-50 dark:hover:bg-red-950/30 text-red-500 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* ── Right: Add/Edit Form (7 cols) ───────────────────── */}
        <div className="lg:col-span-7">
          <Card className="bg-white dark:bg-[#181818] border border-black/[0.07] dark:border-white/[0.06] rounded-2xl shadow-[0_2px_12px_rgba(0,0,0,0.04)] dark:shadow-[0_2px_20px_rgba(0,0,0,0.3)] overflow-hidden transition-colors duration-500">
            <CardHeader className="border-b border-black/[0.06] dark:border-white/[0.06] bg-neutral-50/60 dark:bg-black/[0.06] px-6 py-5">
              <CardTitle className="text-sm font-semibold font-heading tracking-wide text-neutral-800 dark:text-neutral-100">
                {editingItem ? '✏️ Edit Featured Slide' : '✦ Create New Slide'}
              </CardTitle>
              <CardDescription className="text-neutral-500 dark:text-neutral-400 text-xs font-light mt-0.5 leading-relaxed">
                Configure the heading, dish image, linked menu item, and floating popup badges.
              </CardDescription>
            </CardHeader>

            <CardContent className="p-6">
              <form onSubmit={handleSaveSlide} className="space-y-6">

                {/* Title + Subtitle */}
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="slide-title" className="text-[10px] font-bold uppercase tracking-widest text-neutral-500 dark:text-neutral-400">
                      Featured Heading *
                    </Label>
                    <Input
                      id="slide-title"
                      value={title}
                      onChange={e => setTitle(e.target.value)}
                      placeholder="e.g. Modern Levant Masterpiece"
                      required
                      className="bg-[#F8F6F3] dark:bg-[#121212] border-black/[0.07] dark:border-white/[0.07] focus-visible:ring-[#FF8A00] focus-visible:border-[#FF8A00]/50 text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-600 rounded-xl h-10 text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="slide-subtitle" className="text-[10px] font-bold uppercase tracking-widest text-neutral-500 dark:text-neutral-400">
                      Featured Subtitle
                    </Label>
                    <Input
                      id="slide-subtitle"
                      value={subtitle}
                      onChange={e => setSubtitle(e.target.value)}
                      placeholder="e.g. Infused with organic Levant spices"
                      className="bg-[#F8F6F3] dark:bg-[#121212] border-black/[0.07] dark:border-white/[0.07] focus-visible:ring-[#FF8A00] focus-visible:border-[#FF8A00]/50 text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-600 rounded-xl h-10 text-sm"
                    />
                  </div>
                </div>

                {/* Image + Menu Link */}
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-bold uppercase tracking-widest text-neutral-500 dark:text-neutral-400">
                      Dish Image *
                    </Label>
                    <div className="flex gap-2.5 items-center">
                      <Input
                        type="file"
                        accept="image/*"
                        ref={fileInputRef}
                        onChange={handleUploadImage}
                        className="bg-[#F8F6F3] dark:bg-[#121212] border-black/[0.07] dark:border-white/[0.07] text-xs text-neutral-500 dark:text-neutral-400 cursor-pointer flex-1 rounded-xl h-10 file:text-[#FF8A00] file:bg-[#FF8A00]/[0.07] file:border-0 file:rounded-lg file:px-3 file:py-1 file:mr-2 file:text-[10px] file:font-semibold"
                      />
                      {uploadingImage && <Loader2 className="h-4 w-4 animate-spin shrink-0 text-[#FF8A00]" />}
                    </div>
                    <Input
                      id="slide-image"
                      value={imageUrl}
                      onChange={e => setImageUrl(e.target.value)}
                      placeholder="Or paste an image URL"
                      required
                      className="bg-[#F8F6F3] dark:bg-[#121212] border-black/[0.07] dark:border-white/[0.07] focus-visible:ring-[#FF8A00] focus-visible:border-[#FF8A00]/50 text-xs text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-600 rounded-xl h-10"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="slide-link" className="text-[10px] font-bold uppercase tracking-widest text-neutral-500 dark:text-neutral-400">
                      Linked Menu Item
                    </Label>
                    <select
                      id="slide-link"
                      value={linkedMenuItem}
                      onChange={e => setLinkedMenuItem(e.target.value)}
                      className="w-full rounded-xl border border-black/[0.07] dark:border-white/[0.07] bg-[#F8F6F3] dark:bg-[#121212] px-3 py-2 text-sm text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-1 focus:ring-[#FF8A00] h-10 cursor-pointer transition-all"
                    >
                      <option value="">No specific link</option>
                      {menuItems.map(item => (
                        <option key={item.id} value={item.id}>
                          {item.name} — Rs.{item.price.toFixed(0)}
                        </option>
                      ))}
                    </select>
                    <p className="text-[10px] text-neutral-400 dark:text-neutral-500 leading-relaxed font-light">
                      Clicking the slide will deep-link to this item in the menu book.
                    </p>
                  </div>
                </div>

                {/* Popup Cards Editor */}
                <div className="border border-black/[0.07] dark:border-white/[0.07] rounded-2xl overflow-hidden">
                  <div className="bg-neutral-50/60 dark:bg-black/[0.06] px-5 py-4 border-b border-black/[0.06] dark:border-white/[0.06]">
                    <h3 className="text-[10px] font-bold uppercase tracking-widest text-neutral-700 dark:text-neutral-300">
                      Floating Popup Badges ({popupCards.length})
                    </h3>
                    <p className="text-[10px] text-neutral-400 dark:text-neutral-500 mt-0.5 font-light">Customize floating info overlays around your dish.</p>
                  </div>

                  <div className="p-5 space-y-4">
                    {/* Existing cards */}
                    {popupCards.length > 0 && (
                      <div className="grid gap-2 sm:grid-cols-2">
                        {popupCards.map(card => (
                          <div
                            key={card.id}
                            className="flex gap-2.5 p-3 items-center rounded-xl bg-neutral-50/60 dark:bg-[#1f1f1f]/60 border border-black/[0.06] dark:border-white/[0.06] justify-between"
                          >
                            <div className="flex gap-2 items-center min-w-0">
                              <div className="p-1.5 rounded-lg bg-[#FF8A00]/[0.07] shrink-0">
                                {getCardIcon(card.type)}
                              </div>
                              <div className="min-w-0">
                                <h4 className="font-semibold text-[11px] text-neutral-900 dark:text-neutral-100 truncate leading-tight">{card.title}</h4>
                                <p className="text-[9px] text-neutral-500 dark:text-neutral-400 truncate font-light">{card.subtitle}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <span className="text-[8px] px-1.5 py-0.5 rounded-full bg-black/[0.04] dark:bg-white/[0.04] border border-black/[0.05] dark:border-white/[0.05] text-neutral-400 dark:text-neutral-500 whitespace-nowrap">
                                {card.position}
                              </span>
                              <button
                                type="button"
                                onClick={() => removePopupCard(card.id)}
                                className="text-neutral-400 hover:text-red-500 p-0.5 transition-colors cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Add card form */}
                    <div className="p-4 rounded-xl bg-[#F8F6F3] dark:bg-[#121212] border border-black/[0.06] dark:border-white/[0.06] space-y-3 transition-colors duration-500">
                      <div className="grid gap-3 grid-cols-2 sm:grid-cols-4">
                        <div className="space-y-1.5">
                          <Label className="text-[9px] font-bold uppercase tracking-widest text-neutral-400 dark:text-neutral-500">Type</Label>
                          <select
                            value={newCardType}
                            onChange={e => setNewCardType(e.target.value as PopupCard['type'])}
                            className="w-full rounded-lg bg-white dark:bg-[#1f1f1f] border border-black/[0.07] dark:border-white/[0.07] px-2 py-1.5 text-xs text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-1 focus:ring-[#FF8A00] cursor-pointer"
                          >
                            <option value="rating">Rating Card</option>
                            <option value="chef">Chef Choice</option>
                            <option value="fresh">Fresh Ingredient</option>
                            <option value="trending">Trending</option>
                            <option value="favorite">Customer Fav</option>
                          </select>
                        </div>

                        <div className="space-y-1.5">
                          <Label className="text-[9px] font-bold uppercase tracking-widest text-neutral-400 dark:text-neutral-500">Position</Label>
                          <select
                            value={newCardPos}
                            onChange={e => setNewCardPos(e.target.value as PopupCard['position'])}
                            className="w-full rounded-lg bg-white dark:bg-[#1f1f1f] border border-black/[0.07] dark:border-white/[0.07] px-2 py-1.5 text-xs text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-1 focus:ring-[#FF8A00] cursor-pointer"
                          >
                            <option value="top-left">Top Left</option>
                            <option value="top-right">Top Right</option>
                            <option value="middle-right">Middle Right</option>
                            <option value="bottom-left">Bottom Left</option>
                            <option value="bottom-right">Bottom Right</option>
                          </select>
                        </div>

                        <div className="space-y-1.5">
                          <Label className="text-[9px] font-bold uppercase tracking-widest text-neutral-400 dark:text-neutral-500">Badge Title</Label>
                          <Input
                            value={newCardTitle}
                            onChange={e => setNewCardTitle(e.target.value)}
                            placeholder="e.g. 4.9/5"
                            className="bg-white dark:bg-[#1f1f1f] border-black/[0.07] dark:border-white/[0.07] text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 h-8 text-xs focus-visible:ring-[#FF8A00] rounded-lg"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <Label className="text-[9px] font-bold uppercase tracking-widest text-neutral-400 dark:text-neutral-500">Description</Label>
                          <Input
                            value={newCardSubtitle}
                            onChange={e => setNewCardSubtitle(e.target.value)}
                            placeholder="e.g. From 2K+ reviews"
                            className="bg-white dark:bg-[#1f1f1f] border-black/[0.07] dark:border-white/[0.07] text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 h-8 text-xs focus-visible:ring-[#FF8A00] rounded-lg"
                          />
                        </div>
                      </div>

                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <Label className="text-[9px] font-bold uppercase tracking-widest text-neutral-400 dark:text-neutral-500">Delay (s)</Label>
                          <Input
                            type="number"
                            step="0.1"
                            value={newCardDelay}
                            onChange={e => setNewCardDelay(parseFloat(e.target.value) || 0)}
                            className="bg-white dark:bg-[#1f1f1f] border-black/[0.07] dark:border-white/[0.07] text-neutral-900 dark:text-neutral-100 h-7 w-16 text-xs p-1.5 focus-visible:ring-[#FF8A00] rounded-lg"
                          />
                        </div>
                        <Button
                          type="button"
                          size="sm"
                          onClick={addPopupCard}
                          className="bg-black/[0.05] dark:bg-white/[0.05] border border-black/[0.08] dark:border-white/[0.08] hover:bg-black/[0.09] dark:hover:bg-white/[0.09] text-neutral-800 dark:text-neutral-200 text-xs rounded-lg cursor-pointer px-3.5"
                        >
                          <Plus className="h-3.5 w-3.5 mr-1.5 text-[#FF8A00]" /> Add Badge
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Live Preview */}
                <div className="space-y-3">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-[#FF8A00]" />
                    <Label className="text-[10px] font-bold uppercase tracking-widest text-neutral-600 dark:text-neutral-300">
                      Realtime Live Preview
                    </Label>
                  </div>

                  <div className="relative aspect-[16/8] w-full rounded-2xl overflow-hidden bg-[#F8F6F3] dark:bg-[#111111] border border-black/[0.07] dark:border-white/[0.06] flex items-center select-none transition-colors duration-500">
                    {/* Subtle gradient glow */}
                    <div className="absolute top-0 right-0 w-[55%] h-[55%] rounded-full pointer-events-none opacity-60"
                      style={{ background: 'radial-gradient(circle, rgba(255,138,0,0.07) 0%, transparent 68%)' }} />

                    {/* Left: Text content */}
                    <div className="w-1/2 p-5 z-10 space-y-2">
                      <span className="text-[7px] tracking-[0.35em] font-bold text-[#FF8A00] block uppercase">
                        EXPERIENCE THE ART OF DINING
                      </span>
                      <h2 className="text-lg md:text-xl font-bold font-serif text-neutral-900 dark:text-neutral-50 leading-tight">
                        {title || 'Taste the Moment'}
                      </h2>
                      <p className="text-[10px] text-neutral-500 dark:text-neutral-400 leading-relaxed font-light line-clamp-2">
                        {subtitle || 'Where time-honored Mediterranean flavors meet contemporary luxury.'}
                      </p>
                      <div className="flex gap-2 pt-2">
                        <div className="h-5 px-3 rounded bg-[#FF8A00] flex items-center text-[7px] font-bold text-white tracking-widest uppercase">Explore Menu</div>
                        <div className="h-5 px-3 rounded border border-black/10 dark:border-white/10 flex items-center text-[7px] font-bold text-neutral-600 dark:text-neutral-400 tracking-widest uppercase">Our Story</div>
                      </div>
                    </div>

                    {/* Right: Dish image */}
                    <div className="w-1/2 h-full relative flex items-center justify-center p-3">
                      {/* Orange ambient glow */}
                      <div className="absolute bottom-[18%] w-[50%] h-[12%] rounded-full pointer-events-none"
                        style={{ background: 'rgba(255,138,0,0.18)', filter: 'blur(18px)' }} />

                      <motion.div
                        className="w-[80%] aspect-square relative drop-shadow-[0_12px_18px_rgba(0,0,0,0.22)] dark:drop-shadow-[0_12px_24px_rgba(0,0,0,0.5)]"
                        animate={{ y: [0, -8, 0], rotate: [0, 0.8, 0] }}
                        transition={{ repeat: Infinity, duration: 5, ease: 'easeInOut' }}
                      >
                        {imageUrl ? (
                          <img src={imageUrl} alt="Dish Preview" className="h-full w-full object-contain" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center rounded-full bg-black/[0.04] dark:bg-white/[0.04] border border-black/[0.06] dark:border-white/[0.06]">
                            <ImageIcon className="h-7 w-7 text-neutral-400" />
                          </div>
                        )}
                      </motion.div>

                      {/* Live popup badges */}
                      {popupCards.map(card => {
                        const pos: Record<string, string> = {
                          'top-left':    'top-3 left-2',
                          'top-right':   'top-3 right-2',
                          'bottom-left': 'bottom-3 left-2',
                          'bottom-right':'bottom-3 right-2',
                          'middle-right':'top-1/2 -translate-y-1/2 right-2',
                        }
                        return (
                          <motion.div
                            key={card.id}
                            className={`absolute ${pos[card.position] ?? 'top-3 right-2'} bg-white/90 dark:bg-[#1f1f1f]/90 backdrop-blur-md px-2 py-1 rounded-lg border border-black/[0.05] dark:border-white/[0.05] shadow-sm flex items-center gap-1.5 z-20 max-w-[110px]`}
                            animate={{ y: [0, -4, 0] }}
                            transition={{ repeat: Infinity, duration: 3 + card.delay, ease: 'easeInOut', delay: card.delay }}
                          >
                            <div className="shrink-0">{getCardIcon(card.type)}</div>
                            <div className="min-w-0">
                              <h4 className="text-[7px] font-bold text-neutral-900 dark:text-neutral-100 truncate leading-tight">{card.title}</h4>
                              <p className="text-[6px] text-neutral-500 dark:text-neutral-400 truncate font-light">{card.subtitle}</p>
                            </div>
                          </motion.div>
                        )
                      })}
                    </div>
                  </div>
                </div>

                {/* Submit Row */}
                <div className="flex justify-between items-center pt-4 border-t border-black/[0.06] dark:border-white/[0.06]">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      id="slide-visible"
                      checked={isVisible}
                      onChange={e => setIsVisible(e.target.checked)}
                      className="rounded accent-[#FF8A00] h-4 w-4 cursor-pointer"
                    />
                    <span className="text-sm text-neutral-600 dark:text-neutral-400 font-light">Visible on landing slider</span>
                  </label>

                  <Button
                    type="submit"
                    disabled={saving || uploadingImage}
                    className="bg-[#FF8A00] hover:bg-[#e07a00] text-white shadow-md shadow-[#FF8A00]/15 px-6 font-semibold rounded-xl h-10 cursor-pointer"
                  >
                    {saving ? (
                      <><Loader2 className="h-4 w-4 animate-spin mr-2" /> Saving...</>
                    ) : (
                      editingItem ? '✓ Update Slide' : '✦ Publish Slide'
                    )}
                  </Button>
                </div>

              </form>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  )
}
