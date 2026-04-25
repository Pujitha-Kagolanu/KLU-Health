import { createClient } from '@supabase/supabase-js'

const supabaseUrl = "https://nerkstvybcyxaewtydrx.supabase.co"
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5lcmtzdHZ5YmN5eGFld3R5ZHJ4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzcxMzA3MzUsImV4cCI6MjA5MjcwNjczNX0.1qHgNdppp2UuIgGfioxXjYZdQA7asxGNGIIMS_JRGXI"

if (!supabaseUrl || !supabaseAnonKey) {
    console.warn('Missing Supabase credentials in .env file')
}

export const supabase = createClient(supabaseUrl || '', supabaseAnonKey || '')
