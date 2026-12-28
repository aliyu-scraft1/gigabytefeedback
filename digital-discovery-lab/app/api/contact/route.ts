import { NextResponse } from "next/server";
import { z } from "zod";

const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  subject: z.string().trim().min(3).max(160),
  kind: z.enum(["message", "product-suggestion", "correction", "partnership"]),
  message: z.string().trim().min(10).max(5000),
  website: z.string().max(0).optional(),
}).strict();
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
  const from = process.env.RESEND_FROM_EMAIL?.trim();
  const to = process.env.CONTACT_TO_EMAIL?.trim();
  if (!apiKey || !from || !to) {
    return NextResponse.json({ message: "Contact email is not configured. Add RESEND_API_KEY, RESEND_FROM_EMAIL, and CONTACT_TO_EMAIL to the project environment." }, { status: 503 });
  }
  if (overLimit(request)) return NextResponse.json({ message: "Too many attempts. Please try again in a minute." }, { status: 429 });

  let payload: unknown;
  try { payload = await request.json(); } catch { return NextResponse.json({ message: "Invalid request." }, { status: 400 }); }
  const parsed = contactSchema.safeParse(payload);
  if (!parsed.success) return NextResponse.json({ message: "Check the name, email, subject, and message fields and try again." }, { status: 400 });
  if (parsed.data.website) return NextResponse.json({ ok: true });

  const { name, email, subject, kind, message } = parsed.data;
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [to], reply_to: email, subject: `[${kind}] ${subject}`, text: `From: ${name}\nReply-to: ${email}\nType: ${kind}\n\n${message}` }),
      cache: "no-store",
    });
    if (!response.ok) return NextResponse.json({ message: "The email service rejected the message. Check the sender domain and Resend configuration." }, { status: 502 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ message: "The email service could not be reached. Try again later." }, { status: 502 });
  }
}
