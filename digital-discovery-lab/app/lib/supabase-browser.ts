import { createBrowserClient } from "@supabase/ssr";

export const publicSupabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
export const publicSupabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export function createLabBrowserClient() {
  if (!publicSupabaseUrl || !publicSupabaseKey) {
    throw new Error("Configure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY first.");
  }
  return createBrowserClient(publicSupabaseUrl, publicSupabaseKey);
}
