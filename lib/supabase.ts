import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Database = {
  public: {
    Tables: {
      sections: {
        Row: {
          id: string
          name: string
          price: number
          color: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          price: number
          color?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          price?: number
          color?: string
          created_at?: string
          updated_at?: string
        }
      }
      seats: {
        Row: {
          id: string
          seat_number: string
          section_id: string
          is_available: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          seat_number: string
          section_id: string
          is_available?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          seat_number?: string
          section_id?: string
          is_available?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      bookings: {
        Row: {
          id: string
          booking_number: string
          customer_name: string
          customer_phone: string
          customer_email: string | null
          total_price: number
          payment_method: string
          status: string
          attended: boolean
          attendance_time: string | null
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          booking_number: string
          customer_name: string
          customer_phone: string
          customer_email?: string | null
          total_price: number
          payment_method: string
          status?: string
          attended?: boolean
          attendance_time?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          booking_number?: string
          customer_name?: string
          customer_phone?: string
          customer_email?: string | null
          total_price?: number
          payment_method?: string
          status?: string
          attended?: boolean
          attendance_time?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      booking_seats: {
        Row: {
          id: string
          booking_id: string
          seat_id: string
          price: number
          created_at: string
        }
        Insert: {
          id?: string
          booking_id: string
          seat_id: string
          price: number
          created_at?: string
        }
        Update: {
          id?: string
          booking_id?: string
          seat_id?: string
          price?: number
          created_at?: string
        }
      }
      notifications: {
        Row: {
          id: string
          booking_id: string
          type: string
          title: string
          message: string
          is_read: boolean
          created_at: string
        }
        Insert: {
          id?: string
          booking_id: string
          type: string
          title: string
          message: string
          is_read?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          booking_id?: string
          type?: string
          title?: string
          message?: string
          is_read?: boolean
          created_at?: string
        }
      }
      activity_logs: {
        Row: {
          id: string
          action: string
          entity_type: string
          entity_id: string | null
          details: any
          created_at: string
        }
        Insert: {
          id?: string
          action: string
          entity_type: string
          entity_id?: string | null
          details?: any
          created_at?: string
        }
        Update: {
          id?: string
          action?: string
          entity_type?: string
          entity_id?: string | null
          details?: any
          created_at?: string
        }
      }
    }
  }
}
