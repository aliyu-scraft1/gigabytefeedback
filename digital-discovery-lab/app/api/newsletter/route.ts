import { NextResponse } from "next/server";
import { z } from "zod";

const requestSchema = z.object({ email: z.string().trim().email().max(254) }).strict();
const attempts = new Map<string, { count: number; expiresAt: number }>();

function overLimit(request: Request) {
  const address = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  const attempt = attempts.get(address);
  if (!attempt || attempt.expiresAt <= now) {
    attempts.set(address, { count: 1, expiresAt: now + 60_000 });
    return false;
  }
  attempt.count += 1;
  return attempt.count > 5;
}

export async function POST(request: Request) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const audienceId = process.env.RESEND_AUDIENCE_ID?.trim();
  if (!apiKey || !audienceId) {
    return NextResponse.json({ message: "Newsletter signup is not configured. Add RESEND_API_KEY and RESEND_AUDIENCE_ID to the project environment." }, { status: 503 });
  }
  if (overLimit(request)) return NextResponse.json({ message: "Too many attempts. Please try again in a minute." }, { status: 429 });

  let payload: unknown;
  try { payload = await request.json(); } catch { return NextResponse.json({ message: "Invalid request." }, { status: 400 }); }
  const parsed = requestSchema.safeParse(payload);
  if (!parsed.success) return NextResponse.json({ message: "Enter a valid email address." }, { status: 400 });

  try {
    const response = await fetch("https://api.resend.com/contacts", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ email: parsed.data.email, audience_id: audienceId, unsubscribed: false }),
      cache: "no-store",
    });
    if (!response.ok) return NextResponse.json({ message: "The email service could not add that address. Check your Resend audience settings." }, { status: 502 });
    return NextResponse.json({ ok: true, message: "Subscription request accepted." });
  } catch {
    return NextResponse.json({ message: "The email service could not be reached. Try again later." }, { status: 502 });
  }
}
