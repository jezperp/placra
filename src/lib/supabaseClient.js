import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// DUMMY_MODE: i dummy-läge är .env tom. Faller tillbaka på placeholder-värden
// så importen inte kraschar appen — klienten anropas ändå aldrig i dummy-läge.
export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-anon-key',
)
