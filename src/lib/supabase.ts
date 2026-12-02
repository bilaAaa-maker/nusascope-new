import { createClient } from '@supabase/supabase-js';

// Pastikan variabel ini nanti diambil dari Vercel Environment Variables (.env)
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);