import type { Metadata } from "next";
import { SiteFooter } from "@/app/components/site-footer";
import { SiteHeader } from "@/app/components/site-header";
import { ContactForm } from "@/app/components/contact-form";

export const metadata: Metadata = { title: "Contact", description: "Contact The Digital Discovery Lab or suggest a digital product for consideration." };

export default function ContactPage() {
  const configured = Boolean(process.env.RESEND_API_KEY && process.env.RESEND_FROM_EMAIL && process.env.CONTACT_TO_EMAIL);
  return (
    <main>
      <SiteHeader />
      <section className="page-width inner-hero"><p className="eyebrow">SAY HELLO</p><h1>What have you discovered?</h1><p>Questions, suggestions, corrections, and thoughtful product tips are welcome.</p></section>
      <section className="page-width content-section">
        {!configured && <div className="status-panel">Contact delivery is not configured yet. To enable sending, set <code>RESEND_API_KEY</code>, <code>RESEND_FROM_EMAIL</code>, and <code>CONTACT_TO_EMAIL</code> in the project environment.</div>}
        <ContactForm configured={configured} />
        <div className="article-section" style={{ maxWidth: 720, marginTop: 26 }}><h2>Product consideration</h2><p>Businesses can suggest a digital product for possible review through the contact form. Paid partnerships do not guarantee a positive review or publication.</p></div>
      </section>
      <SiteFooter />
    </main>
  );
}
