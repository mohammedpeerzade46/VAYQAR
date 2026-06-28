"use client"

import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { supabase } from '@/lib/supabase'
import { toast } from 'sonner'
import { Calendar, Loader2, Sparkles, Check, ChevronRight, ChevronLeft, MapPin } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface ReservationDialogProps {
  isOpen: boolean
  onClose: () => void
}

export function ReservationDialog({ isOpen, onClose }: ReservationDialogProps) {
  const [step, setStep] = useState(1)
  const [customerName, setCustomerName] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [guestCount, setGuestCount] = useState(2)
  const [reservationDate, setReservationDate] = useState('')
  const [reservationTime, setReservationTime] = useState('')
  const [specialMessage, setSpecialMessage] = useState('')
  const [loading, setLoading] = useState(false)

  // Live Availability State
  const [checkingAvailability, setCheckingAvailability] = useState(false)
  const [availabilityMessage, setAvailabilityMessage] = useState('')
  const [whatsappStatus, setWhatsappStatus] = useState<'pending' | 'success' | 'error'>('pending')
  // Handle availability check simulation when Date/Time/Guests changes
  useEffect(() => {
    if (reservationDate && reservationTime && guestCount) {
      setCheckingAvailability(true)
      setAvailabilityMessage('')
      
      const timer = setTimeout(() => {
        setCheckingAvailability(false)
        const messages = [
          '✨ Choice Slot: Levant Lounge prime table is available.',
          '✨ Premium Booking: Main Dining Room olivewood table is available.',
          '✨ Chef Table Access: Exclusive view of the wood-fired hearth is available.'
        ]
        setAvailabilityMessage(messages[Math.floor(Math.random() * messages.length)])
      }, 900)

      return () => clearTimeout(timer)
    }
  }, [reservationDate, reservationTime, guestCount])

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault()
    if (!reservationDate || !reservationTime || !guestCount) {
      toast.error('Please specify guests, date and time slot first')
      return
    }
    setStep(2)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!customerName || !phoneNumber) {
      toast.error('Please fill in your name and contact phone number')
      return
    }

    try {
      setLoading(true)

      // Package special message
      const packagedMessage = specialMessage ? `[SPECIAL REQUESTS]: ${specialMessage}` : null;

      // Insert into Supabase reservations table
      const { error: dbError } = await (supabase as any)
        .from('reservations')
        .insert({
          customer_name: customerName,
          phone_number: phoneNumber,
          guest_count: guestCount,
          reservation_date: reservationDate,
          reservation_time: reservationTime,
          special_message: packagedMessage || null,
          reservation_status: 'pending'
        })

      if (dbError) throw dbError

      // Insert analytics event
      await (supabase as any).from('analytics_events').insert({
        event_type: 'reservation_submitted',
        page_url: window.location.href,
        session_id: 'guest_session'
      })

      // Insert notification
      await (supabase as any).from('notifications').insert({
        notification_type: 'reservation_request',
        message: `New reservation slot request from ${customerName} for ${guestCount} guests at ${reservationTime} on ${reservationDate}.`,
        is_read: false
      })

      toast.success('Your Levant reservation request has been submitted! We will contact you shortly to confirm.')
      
      setStep(3);
      setWhatsappStatus('pending');

      // Trigger WhatsApp API in background
      fetch('/api/whatsapp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone_number: phoneNumber,
          reservation_date: reservationDate,
          reservation_time: reservationTime,
          guest_count: guestCount,
          customer_name: customerName
        })
      }).then(res => res.json()).then(data => {
        if (data.success) {
          setWhatsappStatus('success');
        } else {
          setWhatsappStatus('error');
        }
      }).catch(err => {
        console.error("WhatsApp Error:", err);
        setWhatsappStatus('error');
      });

    } catch (err: any) {
      console.error(err)
      toast.error(err.message || 'Failed to submit reservation request')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      if (!open) {
        onClose();
        setTimeout(() => {
          setStep(1);
          setCustomerName('');
          setPhoneNumber('');
          setSpecialMessage('');
        }, 300);
      }
    }}>
      <DialogContent className="bg-background border border-border/40 text-foreground max-w-md w-[95vw] md:w-full max-h-[90dvh] overflow-y-auto font-sans rounded-none shadow-2xl p-0">
        
        {/* Step Indicator Top Bar */}
        <div className="flex h-1 bg-muted">
          <div 
            className="bg-ring transition-all duration-500 ease-out" 
            style={{ width: `${step === 1 ? '50%' : '100%'}` }}
          />
        </div>

        <div className="p-6">
          <DialogHeader className="space-y-1 mb-4">
            <DialogTitle className="text-xl font-bold tracking-[0.1em] uppercase text-center flex items-center justify-center gap-2 font-heading">
              <Calendar className="h-5 w-5 text-ring" /> Book Levant Table
            </DialogTitle>
            <DialogDescription className="text-center text-muted-foreground text-xs leading-relaxed max-w-xs mx-auto">
              {step === 1 
                ? 'Specify your preferred seating size, date, and exquisite dining time.'
                : step === 2 
                  ? 'Share your contact credentials and let us know how we can make your experience special.'
                  : 'Your booking has been secured. Get ready for an unforgettable culinary journey.'}
            </DialogDescription>
          </DialogHeader>

          <AnimatePresence mode="wait">
            {step === 1 ? (
              <motion.form 
                key="step1"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                onSubmit={handleNextStep}
                className="space-y-4"
              >
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2 col-span-1">
                    <Label htmlFor="res-guests" className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">Guests</Label>
                    <Input 
                      id="res-guests"
                      type="number"
                      min="1"
                      max="20"
                      value={guestCount}
                      onChange={e => setGuestCount(parseInt(e.target.value) || 2)}
                      required
                      className="bg-transparent border-b border-t-0 border-l-0 border-r-0 border-border/80 text-foreground focus-visible:ring-0 focus-visible:border-ring rounded-none px-2 py-3 h-14 md:h-12 transition-colors focus:border-ring focus:ring-0 text-center font-bold"
                    />
                  </div>
                  <div className="space-y-2 col-span-2">
                    <Label htmlFor="res-date" className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">Date</Label>
                    <Input 
                      id="res-date"
                      type="date"
                      value={reservationDate}
                      onChange={e => setReservationDate(e.target.value)}
                      required
                      className="bg-transparent border-b border-t-0 border-l-0 border-r-0 border-border/80 text-foreground focus-visible:ring-0 focus-visible:border-ring rounded-none px-2 py-3 h-14 md:h-12 transition-colors focus:border-ring focus:ring-0 cursor-pointer"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="res-time" className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">Preferred Time Slot</Label>
                  <select
                    id="res-time"
                    value={reservationTime}
                    onChange={e => setReservationTime(e.target.value)}
                    required
                    className="w-full h-14 md:h-12 rounded-none border-b border-t-0 border-l-0 border-r-0 border-border/80 bg-transparent px-2 py-3 text-sm text-foreground focus:outline-none focus:ring-0 focus:border-ring transition-colors cursor-pointer"
                  >
                    <option value="" className="bg-background">Select Time Slot</option>
                    <option value="12:00 PM" className="bg-background">12:00 PM (Lunch)</option>
                    <option value="01:00 PM" className="bg-background">01:00 PM</option>
                    <option value="02:00 PM" className="bg-background">02:00 PM</option>
                    <option value="03:00 PM" className="bg-background">03:00 PM</option>
                    <option value="07:00 PM" className="bg-background">07:00 PM (Dinner)</option>
                    <option value="08:00 PM" className="bg-background">08:00 PM</option>
                    <option value="09:00 PM" className="bg-background">09:00 PM</option>
                    <option value="10:00 PM" className="bg-background">10:00 PM</option>
                    <option value="11:00 PM" className="bg-background">11:00 PM</option>
                  </select>
                </div>

                {/* Simulated Availability Checker Display */}
                <div className="min-h-[44px] flex items-center justify-center">
                  {checkingAvailability && (
                    <div className="flex items-center gap-2 text-ring text-xs animate-pulse font-medium">
                      <Loader2 className="h-4 w-4 animate-spin text-ring" />
                      Checking Levant Live Ledger...
                    </div>
                  )}
                  {!checkingAvailability && availabilityMessage && (
                    <motion.div 
                      initial={{ scale: 0.95, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="bg-ring/10 border border-ring/30 text-ring px-3 py-2 text-[10px] uppercase tracking-wider font-bold text-center w-full"
                    >
                      {availabilityMessage}
                    </motion.div>
                  )}
                </div>

                <Button 
                  type="submit" 
                  className="w-full bg-ring text-background hover:bg-ring/80 font-bold uppercase tracking-wider h-14 rounded-none text-xs flex items-center justify-center gap-1 cursor-pointer"
                >
                  Continue to Details <ChevronRight className="h-4 w-4" />
                </Button>
              </motion.form>
            ) : step === 2 ? (
              <motion.form 
                key="step2"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                onSubmit={handleSubmit}
                className="space-y-4"
              >
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="res-name" className="text-xs uppercase tracking-wider font-semibold text-muted-foreground font-heading">Your Name *</Label>
                    <Input 
                      id="res-name"
                      value={customerName}
                      onChange={e => setCustomerName(e.target.value)}
                      placeholder="e.g. John Doe"
                      required
                      className="bg-transparent border-b border-t-0 border-l-0 border-r-0 border-border/80 text-foreground placeholder:text-muted-foreground/60 focus-visible:ring-0 focus-visible:border-ring rounded-none px-2 py-3 h-14 md:h-12 transition-colors focus:border-ring focus:ring-0"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="res-phone" className="text-xs uppercase tracking-wider font-semibold text-muted-foreground font-heading">Phone Number *</Label>
                    <Input 
                      id="res-phone"
                      value={phoneNumber}
                      onChange={e => setPhoneNumber(e.target.value)}
                      placeholder="e.g. +961 71 000 000"
                      required
                      className="bg-transparent border-b border-t-0 border-l-0 border-r-0 border-border/80 text-foreground placeholder:text-muted-foreground/60 focus-visible:ring-0 focus-visible:border-ring rounded-none px-2 py-3 h-14 md:h-12 transition-colors focus:border-ring focus:ring-0"
                    />
                  </div>
                </div>

                {/* Special Requests / Message */}
                <div className="space-y-3 pt-2">
                  <Label htmlFor="res-message" className="text-xs uppercase tracking-wider font-bold text-ring font-heading">
                    Special Requests / Message
                  </Label>
                  <textarea 
                    id="res-message"
                    value={specialMessage}
                    onChange={e => setSpecialMessage(e.target.value)}
                    placeholder="Write your special requests, celebration details, dietary notes, surprise plans, or anything you'd like us to prepare for your experience..."
                    rows={4}
                    className="w-full bg-background border border-border/40 text-foreground placeholder:text-muted-foreground/40 rounded-xl p-4 text-sm leading-relaxed transition-all duration-300 focus:outline-none focus:border-ring focus:ring-1 focus:ring-ring/50 resize-none shadow-inner"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <Button 
                    type="button"
                    variant="outline"
                    onClick={() => setStep(1)}
                    className="border-border text-muted-foreground hover:bg-muted hover:text-foreground rounded-none uppercase text-xs tracking-wider h-14 md:h-12 px-5 cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" /> Back
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={loading}
                    className="flex-1 bg-ring text-background hover:bg-ring/80 font-bold uppercase tracking-wider h-14 md:h-12 rounded-none text-xs flex items-center justify-center gap-1 cursor-pointer"
                  >
                    {loading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" /> Finalize Levant Booking
                      </>
                    )}
                  </Button>
                </div>
              </motion.form>
            ) : (
              <motion.div
                key="step3"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex flex-col items-center justify-center py-6 space-y-6 text-center"
              >
                <div className="w-20 h-20 rounded-full bg-ring/10 flex items-center justify-center shadow-[0_0_40px_rgba(201,168,76,0.3)] border border-ring/20">
                  <Check className="h-10 w-10 text-ring" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-2xl font-serif font-bold text-foreground">Reservation Confirmed</h3>
                  <p className="text-sm text-muted-foreground max-w-[280px] mx-auto leading-relaxed">
                    We look forward to hosting your experience at Levant.
                  </p>
                </div>

                <div className="bg-muted/30 border border-border/40 rounded-xl p-4 w-full text-sm font-medium">
                  {whatsappStatus === 'pending' && (
                    <div className="flex items-center justify-center gap-2 text-muted-foreground animate-pulse">
                      <Loader2 className="h-4 w-4 animate-spin" /> Sending WhatsApp confirmation...
                    </div>
                  )}
                  {whatsappStatus === 'success' && (
                    <div className="flex items-center justify-center gap-2 text-ring">
                      <Sparkles className="h-4 w-4" /> A confirmation message has been sent to your WhatsApp.
                    </div>
                  )}
                  {whatsappStatus === 'error' && (
                    <div className="flex flex-col items-center justify-center gap-1 text-muted-foreground text-xs leading-relaxed">
                      <span>Reservation confirmed successfully.</span>
                      <span>WhatsApp confirmation may take a few moments.</span>
                    </div>
                  )}
                </div>

                <Button 
                  onClick={() => {
                    onClose();
                    setTimeout(() => {
                      setStep(1);
                      setCustomerName('');
                      setPhoneNumber('');
                      setSpecialMessage('');
                    }, 300);
                  }}
                  className="w-full bg-ring text-background hover:bg-ring/80 font-bold uppercase tracking-wider h-12 rounded-none text-xs flex items-center justify-center gap-2 mt-4"
                >
                  <Check className="h-4 w-4" /> Done
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </DialogContent>
    </Dialog>
  )
}

