export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      admins: {
        Row: {
          id: string
          auth_user_id: string
          email: string
          role: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          auth_user_id: string
          email: string
          role?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          auth_user_id?: string
          email?: string
          role?: string
          created_at?: string
          updated_at?: string
        }
      }
      categories: {
        Row: {
          id: string
          name: string
          slug: string
          display_order: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          display_order?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          display_order?: number
          created_at?: string
          updated_at?: string
        }
      }
      menu_items: {
        Row: {
          id: string
          category_id: string
          name: string
          description: string | null
          price: number
          image_url: string | null
          availability: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          category_id: string
          name: string
          description?: string | null
          price: number
          image_url?: string | null
          availability?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          category_id?: string
          name?: string
          description?: string | null
          price?: number
          image_url?: string | null
          availability?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      orders: {
        Row: {
          id: string
          customer_name: string
          phone_number: string
          subtotal: number
          special_notes: string | null
          order_status: 'pending_confirmation' | 'confirmed' | 'preparing' | 'completed' | 'cancelled'
          whatsapp_redirected_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          customer_name: string
          phone_number: string
          subtotal: number
          special_notes?: string | null
          order_status?: 'pending_confirmation' | 'confirmed' | 'preparing' | 'completed' | 'cancelled'
          whatsapp_redirected_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          customer_name?: string
          phone_number?: string
          subtotal?: number
          special_notes?: string | null
          order_status?: 'pending_confirmation' | 'confirmed' | 'preparing' | 'completed' | 'cancelled'
          whatsapp_redirected_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      order_items: {
        Row: {
          id: string
          order_id: string
          menu_item_id: string
          quantity: number
          item_price: number
          item_notes: string | null
        }
        Insert: {
          id?: string
          order_id: string
          menu_item_id: string
          quantity: number
          item_price: number
          item_notes?: string | null
        }
        Update: {
          id?: string
          order_id?: string
          menu_item_id?: string
          quantity?: number
          item_price?: number
          item_notes?: string | null
        }
      }
      reservations: {
        Row: {
          id: string
          customer_name: string
          phone_number: string
          guest_count: number
          reservation_date: string
          reservation_time: string
          special_message: string | null
          reservation_status: 'pending' | 'approved' | 'rejected' | 'completed'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          customer_name: string
          phone_number: string
          guest_count: number
          reservation_date: string
          reservation_time: string
          special_message?: string | null
          reservation_status?: 'pending' | 'approved' | 'rejected' | 'completed'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          customer_name?: string
          phone_number?: string
          guest_count?: number
          reservation_date?: string
          reservation_time?: string
          special_message?: string | null
          reservation_status?: 'pending' | 'approved' | 'rejected' | 'completed'
          created_at?: string
          updated_at?: string
        }
      }
      notifications: {
        Row: {
          id: string
          notification_type: 'new_order' | 'reservation_request' | 'admin_alert'
          message: string
          is_read: boolean
          created_at: string
        }
        Insert: {
          id?: string
          notification_type: 'new_order' | 'reservation_request' | 'admin_alert'
          message: string
          is_read?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          notification_type?: 'new_order' | 'reservation_request' | 'admin_alert'
          message?: string
          is_read?: boolean
          created_at?: string
        }
      }
      gallery_images: {
        Row: {
          id: string
          image_url: string
          image_order: number
          created_at: string
        }
        Insert: {
          id?: string
          image_url: string
          image_order?: number
          created_at?: string
        }
        Update: {
          id?: string
          image_url?: string
          image_order?: number
          created_at?: string
        }
      }
      analytics_events: {
        Row: {
          id: string
          event_type: 'page_view' | 'menu_item_click' | 'add_to_cart' | 'remove_from_cart' | 'checkout_started' | 'whatsapp_redirect' | 'reservation_submitted'
          page_url: string | null
          menu_item_id: string | null
          session_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          event_type: 'page_view' | 'menu_item_click' | 'add_to_cart' | 'remove_from_cart' | 'checkout_started' | 'whatsapp_redirect' | 'reservation_submitted'
          page_url?: string | null
          menu_item_id?: string | null
          session_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          event_type?: 'page_view' | 'menu_item_click' | 'add_to_cart' | 'remove_from_cart' | 'checkout_started' | 'whatsapp_redirect' | 'reservation_submitted'
          page_url?: string | null
          menu_item_id?: string | null
          session_id?: string | null
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      reservation_status: 'pending' | 'approved' | 'rejected' | 'completed'
      order_status: 'pending_confirmation' | 'confirmed' | 'preparing' | 'completed' | 'cancelled'
      notification_type: 'new_order' | 'reservation_request' | 'admin_alert'
      analytics_event_type: 'page_view' | 'menu_item_click' | 'add_to_cart' | 'remove_from_cart' | 'checkout_started' | 'whatsapp_redirect' | 'reservation_submitted'
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
