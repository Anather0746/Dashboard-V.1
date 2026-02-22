import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://sqjbwedpvfmylrkfzzjy.supabase.co'
const supabaseAnonKey = 'sb_publishable_BYfwO_E4YYXfDRp5m32vbQ_3VC6lez4'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
