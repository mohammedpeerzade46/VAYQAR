/* eslint-disable @next/next/no-img-element */
"use client"

import { useEffect, useState, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Plus, Trash2, Loader2, Image as ImageIcon, ExternalLink } from 'lucide-react'
import { toast } from 'sonner'
import { motion, type Variants } from 'framer-motion'

interface GalleryImage {
  id: string
  image_url: string
  image_order: number
  created_at: string
}

export default function BuilderMediaPage() {
  const [images, setImages] = useState<GalleryImage[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imageOrder, setImageOrder] = useState(1)

  const fileInputRef = useRef<HTMLInputElement>(null)

  const fetchImages = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('gallery_images')
        .select('*')
        .order('image_order', { ascending: true })

      if (error) throw error
      setImages(data || [])
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchImages()
  }, [])

  const handleUploadImage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!imageFile) {
      toast.error('Please select an image file to upload')
      return
    }

    try {
      setUploading(true)

      // Upload file to Supabase storage
      const fileExt = imageFile.name.split('.').pop()
      const fileName = `${Math.random().toString(36).substring(2, 15)}.${fileExt}`
      const filePath = `gallery/${fileName}`

      const { error: uploadError } = await supabase.storage
        .from('gallery-images')
        .upload(filePath, imageFile)

      if (uploadError) throw uploadError

      const { data: publicUrlData } = supabase.storage
        .from('gallery-images')
        .getPublicUrl(filePath)

      const imageUrl = publicUrlData.publicUrl

      // Insert into gallery_images table
      const { error: dbError } = await supabase
        .from('gallery_images')
        .insert({
          image_url: imageUrl,
          image_order: imageOrder
        } as any)

      if (dbError) throw dbError

      toast.success('Gallery image uploaded successfully')
      setImageFile(null)
      setImageOrder(images.length + 2)
      if (fileInputRef.current) fileInputRef.current.value = ''
      fetchImages()
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setUploading(false)
    }
  }

  const handleDeleteImage = async (id: string, url: string) => {
    if (!confirm('Are you sure you want to delete this image?')) return

    try {
      // Extract file path from URL
      // E.g., .../storage/v1/object/public/gallery-images/gallery/filename.jpg
      const pathParts = url.split('/gallery-images/')
      if (pathParts.length > 1) {
        const filePath = pathParts[1]
        await supabase.storage.from('gallery-images').remove([filePath])
      }

      const { error } = await supabase
        .from('gallery_images')
        .delete()
        .eq('id', id)

      if (error) throw error
      toast.success('Image deleted from gallery')
      fetchImages()
    } catch (err: any) {
      toast.error(err.message)
    }
  }

  if (loading && images.length === 0) {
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
      <motion.div variants={itemAnim}>
        <h1 className="text-3xl font-bold tracking-tight">Media & Gallery</h1>
        <p className="text-neutral-400 mt-1">Upload and manage high-resolution ambiance and plating images.</p>
      </motion.div>

      <motion.div variants={itemAnim} className="grid gap-8 lg:grid-cols-3">
        {/* Upload Form */}
        <Card className="bg-neutral-900/60 backdrop-blur-md border-neutral-800 text-white shadow-xl lg:col-span-1 h-fit">
          <CardHeader>
            <CardTitle>Upload Media</CardTitle>
            <CardDescription className="text-neutral-400">Add an image to the restaurant gallery carousel.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleUploadImage} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="gallery-file">Select Image *</Label>
                <Input 
                  id="gallery-file" 
                  type="file" 
                  accept="image/*"
                  ref={fileInputRef}
                  onChange={e => setImageFile(e.target.files?.[0] || null)}
                  required
                  className="bg-neutral-800 border-neutral-700 focus-visible:ring-neutral-600 cursor-pointer"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="gallery-order">Display Order (Lower values show first)</Label>
                <Input 
                  id="gallery-order" 
                  type="number"
                  value={imageOrder} 
                  onChange={e => setImageOrder(parseInt(e.target.value) || 1)} 
                  required
                  className="bg-neutral-800 border-neutral-700 focus-visible:ring-neutral-600"
                />
              </div>
              <Button type="submit" disabled={uploading} className="w-full bg-white text-black hover:bg-neutral-200 mt-2">
                {uploading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" /> Uploading...
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4 mr-2" /> Upload to Gallery
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Gallery Images List */}
        <Card className="bg-neutral-900/60 backdrop-blur-md border-neutral-800 text-white shadow-xl lg:col-span-2">
          <CardHeader>
            <CardTitle>Active Gallery Images</CardTitle>
            <CardDescription className="text-neutral-400">Images currently shown on the landing website.</CardDescription>
          </CardHeader>
          <CardContent>
            {images.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-neutral-500 border-2 border-dashed border-neutral-800 rounded-lg">
                <ImageIcon className="h-8 w-8 mb-2" />
                <p>No gallery images uploaded yet</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {images.map((img) => (
                  <div key={img.id} className="relative group rounded-lg overflow-hidden border border-neutral-800 bg-neutral-950 aspect-square flex flex-col justify-between">
                    <img 
                      src={img.image_url} 
                      alt={`Gallery ${img.image_order}`} 
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-3">
                      <div className="flex justify-end gap-2">
                        <a 
                          href={img.image_url} 
                          target="_blank" 
                          rel="noreferrer"
                          className="p-1.5 bg-neutral-900/80 rounded-md hover:bg-neutral-800 text-neutral-300 hover:text-white"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </a>
                        <button 
                          onClick={() => handleDeleteImage(img.id, img.image_url)}
                          className="p-1.5 bg-red-500/80 rounded-md hover:bg-red-600 text-white"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="bg-neutral-900/90 px-2 py-1 rounded text-xs w-fit">
                        Order: {img.image_order}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  )
}
