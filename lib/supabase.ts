import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://wjensnobletnobdjrcbd.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndqZW5zbm9ibGV0bm9iZGpyY2JkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg3ODcxNDksImV4cCI6MjA5NDM2MzE0OX0.QCuHVQ7yui4tJWPQ3HxzIEFSHJFnyQ-Ziaq_ojhUnWA";

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});