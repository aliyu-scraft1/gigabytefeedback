import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const resendKey = process.env.RESEND_API_KEY;
  const audienceId = process.env.RESEND_AUDIENCE_ID;
  if (!url || !key || !resendKey || !audienceId) return NextResponse.json({ message: "Configure Supabase and Resend newsletter credentials first." }, { status: 503 });

  const cookieStore = await cookies();
  const client = createServerClient(url, key, { cookies: { getAll: () => cookieStore.getAll(), setAll: (items) => { for (const item of items) cookieStore.set(item.name, item.value, item.options); } } });
  const { data: { user } } = await client.auth.getUser();
  if (!user) return NextResponse.json({ message: "Sign in required." }, { status: 401 });
  const { data: admin } = await client.from("digital_discovery_admins").select("user_id").eq("user_id", user.id).maybeSingle();
  if (!admin) return NextResponse.json({ message: "Admin access required." }, { status: 403 });

  try {
    const response = await fetch(`https://api.resend.com/audiences/${encodeURIComponent(audienceId)}/contacts`, { headers: { Authorization: `Bearer ${resendKey}` }, cache: "no-store" });
    if (!response.ok) return NextResponse.json({ message: "Resend could not return the audience contacts." }, { status: 502 });
    const payload = await response.json() as { data?: Array<{ id: string; email: string; created_at?: string; unsubscribed?: boolean }> };
    return NextResponse.json({ subscribers: payload.data ?? [] });
  } catch {
    return NextResponse.json({ message: "The Resend contacts API could not be reached." }, { status: 502 });
  }
}
