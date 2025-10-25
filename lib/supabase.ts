import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Page = {
  id: string
  title: string
  icon: string | null
  parent_id: string | null
  created_at: string
  updated_at: string
  is_archived: boolean
}

export type Block = {
  id: string
  page_id: string
  type: string
  content: any
  position: number
  created_at: string
  updated_at: string
}
