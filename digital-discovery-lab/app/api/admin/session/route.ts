import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return NextResponse.json({ authenticated: false, configured: false });

  const cookieStore = await cookies();
  const client = createServerClient(url, key, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(cookiesToSet) {
        for (const { name, value, options } of cookiesToSet) cookieStore.set(name, value, options);
      },
    },
  });

  const { data: { user }, error } = await client.auth.getUser();
  if (error || !user) return NextResponse.json({ authenticated: false, configured: true });
  const { data: admin, error: adminError } = await client.from("digital_discovery_admins").select("user_id").eq("user_id", user.id).maybeSingle();
  if (adminError || !admin) return NextResponse.json({ authenticated: false, configured: true, unauthorized: true }, { status: 403 });
  return NextResponse.json({ authenticated: true, configured: true, email: user.email });
}
