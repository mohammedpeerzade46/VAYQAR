"use client"

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

// Detect if Supabase is properly configured (not placeholder values)
function isSupabaseConfigured() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
  return url.startsWith('http') && !url.includes('your_')
}

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null)
  const router = useRouter()

  useEffect(() => {
    const checkAuth = async () => {
      // --- Local offline mode ---
      if (!isSupabaseConfigured()) {
        const localAdmin = localStorage.getItem('vayqar_local_admin')
        if (localAdmin === '1') {
          setIsAuthenticated(true)
        } else {
          setIsAuthenticated(false)
          router.push('/builder/login')
        }
        return
      }

      // --- Live Supabase mode ---
      const { data: { session } } = await supabase.auth.getSession()

      if (!session) {
        setIsAuthenticated(false)
        router.push('/builder/login')
        return
      }

      // Verify admin role
      const { data: adminData } = await supabase
        .from('admins')
        .select('*')
        .eq('auth_user_id', session.user.id)
        .single()

      if (!adminData) {
        await supabase.auth.signOut()
        setIsAuthenticated(false)
        router.push('/builder/login')
        return
      }

      setIsAuthenticated(true)
    }

    checkAuth()

    // Only subscribe to Supabase auth events when configured
    if (isSupabaseConfigured()) {
      const { data: { subscription } } = supabase.auth.onAuthStateChange((event: any, session: any) => {
        if (event === 'SIGNED_OUT' || !session) {
          setIsAuthenticated(false)
          router.push('/builder/login')
        }
      })
      return () => { subscription.unsubscribe() }
    }
  }, [router])

  if (isAuthenticated === null) {
    return (
      <div className="flex h-screen items-center justify-center bg-neutral-950">
        <div className="animate-pulse flex flex-col items-center">
          <div className="h-12 w-12 rounded-full border-4 border-t-transparent border-neutral-600 animate-spin"></div>
          <p className="mt-4 text-neutral-400">Verifying access...</p>
        </div>
      </div>
    )
  }

  if (isAuthenticated === false) {
    return null
  }

  return <>{children}</>
}

