import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://fithxnohclntfeahwjus.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZpdGh4bm9oY2xudGZlYWh3anVzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgwODI2MjIsImV4cCI6MjA3MzY1ODYyMn0.RGVhu2xe5zQdtF_AY6u5WixuaPDiqaeKNZ_aGFoOSxE'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
