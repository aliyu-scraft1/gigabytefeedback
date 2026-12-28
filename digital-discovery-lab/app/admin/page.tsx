import type { Metadata } from "next";
import { SiteHeader } from "@/app/components/site-header";
import { SiteFooter } from "@/app/components/site-footer";
import { AdminDashboard } from "@/app/components/admin-dashboard";
import { publicSupabaseKey, publicSupabaseUrl } from "@/app/lib/supabase-browser";

export const metadata: Metadata = { title: "Admin dashboard", robots: { index: false, follow: false } };

export default function AdminPage() {
  const newsletterConfigured = Boolean(process.env.RESEND_API_KEY && process.env.RESEND_AUDIENCE_ID);
  return <main><SiteHeader /><section className="page-width inner-hero"><p className="eyebrow">PRIVATE WORKSPACE</p><h1>Content studio</h1><p>Create reviews and tutorials, save drafts, preview your work, and publish only when it is ready.</p></section><AdminDashboard configured={Boolean(publicSupabaseUrl && publicSupabaseKey)} newsletterConfigured={newsletterConfigured} /><SiteFooter /></main>;
}
