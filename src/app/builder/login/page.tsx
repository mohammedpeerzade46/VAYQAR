"use client"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { Loader2, Lock, Mail } from 'lucide-react'

// Detect if Supabase is properly configured (not placeholder values)
function isSupabaseConfigured() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
  return url.startsWith('http') && !url.includes('your_')
}

// Local admin credentials from env
const LOCAL_ADMIN_EMAIL = process.env.NEXT_PUBLIC_LOCAL_ADMIN_EMAIL || ''
const LOCAL_ADMIN_PASSWORD = process.env.NEXT_PUBLIC_LOCAL_ADMIN_PASSWORD || ''

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // --- Local offline auth mode (no Supabase configured) ---
      if (!isSupabaseConfigured()) {
        await new Promise(r => setTimeout(r, 600))
        if (
          email.trim().toLowerCase() === LOCAL_ADMIN_EMAIL.toLowerCase() &&
          password === LOCAL_ADMIN_PASSWORD
        ) {
          localStorage.setItem('vayqar_local_admin', '1')
          toast.success('Logged in successfully')
          router.push('/builder')
        } else {
          throw new Error('Invalid email or password.')
        }
        return
      }

      // --- Live Supabase auth ---
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw error

      const { data: adminData, error: adminError } = await supabase
        .from('admins')
        .select('*')
        .eq('auth_user_id', data.user.id)
        .single()

      if (adminError || !adminData) {
        await supabase.auth.signOut()
        throw new Error('Unauthorized access. Admin privileges required.')
      }

      toast.success('Logged in successfully')
      router.push('/builder')
    } catch (error: any) {
      toast.error(error.message || 'Failed to login')
    } finally {
      setLoading(false)
    }
  }

  const supabaseReady = isSupabaseConfigured()

  return (
    <div className="relative flex items-center justify-center min-h-screen bg-neutral-950 overflow-hidden p-4">
      {/* Ambient background mesh */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-amber-600/5 blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-neutral-700/10 blur-[100px]" />
        <div
          className="absolute inset-0 opacity-[0.015]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
            backgroundSize: '32px 32px',
          }}
        />
      </div>

      <motion.div
        className="relative w-full max-w-md"
        initial={{ opacity: 0, y: 32, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Brand lockup */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.5 }}
          >
            <span className="text-4xl font-bold tracking-[0.2em] text-white">VAYQAR</span>
            <div className="flex items-center justify-center gap-2 mt-2">
              <div className="h-px w-8 bg-neutral-700" />
              <span className="text-xs text-neutral-500 uppercase tracking-widest font-semibold">
                Admin Builder
              </span>
              <div className="h-px w-8 bg-neutral-700" />
            </div>
          </motion.div>
        </div>

        {/* Glassmorphism card */}
        <div className="bg-neutral-900/70 backdrop-blur-xl border border-neutral-800/80 rounded-2xl shadow-2xl p-8 space-y-6">
          <div className="space-y-1">
            <h2 className="text-xl font-semibold text-white">Sign in</h2>
            <p className="text-sm text-neutral-400">Access your restaurant control panel</p>
          </div>

          {!supabaseReady && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="text-xs text-amber-400/90 bg-amber-500/10 border border-amber-500/20 rounded-lg px-4 py-3"
            >
              <span className="font-semibold">Local mode</span> &mdash; use{' '}
              <code className="font-mono">admin@vayqar.com</code> /{' '}
              <code className="font-mono">vayqar2024</code>
            </motion.div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-neutral-300 text-sm font-medium">
                Email
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-500 pointer-events-none" />
                <Input
                  id="email"
                  type="email"
                  placeholder="admin@vayqar.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="pl-9 bg-neutral-800/60 border-neutral-700/70 text-white placeholder:text-neutral-600 focus-visible:ring-neutral-600 focus-visible:border-neutral-600 transition-colors"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-neutral-300 text-sm font-medium">
                Password
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-500 pointer-events-none" />
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="pl-9 bg-neutral-800/60 border-neutral-700/70 text-white placeholder:text-neutral-600 focus-visible:ring-neutral-600 focus-visible:border-neutral-600 transition-colors"
                />
              </div>
            </div>

            <Button
              type="submit"
              className="w-full bg-white text-black hover:bg-neutral-100 font-semibold tracking-wide transition-all duration-200 h-11"
              disabled={loading}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in…
                </span>
              ) : (
                'Sign In'
              )}
            </Button>
          </form>
        </div>

        <p className="text-center text-xs text-neutral-600 mt-6">
          Protected access — unauthorized entry is prohibited.
        </p>
      </motion.div>
    </div>
  )
}
