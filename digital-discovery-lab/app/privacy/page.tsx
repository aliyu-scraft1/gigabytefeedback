import type { Metadata } from "next";
import { SiteFooter } from "@/app/components/site-footer";
import { SiteHeader } from "@/app/components/site-header";

export const metadata: Metadata = { title: "Privacy Policy", description: "Privacy information for The Digital Discovery Lab." };

export default function PrivacyPage() {
  return <main><SiteHeader /><article className="page-width article-main" style={{ maxWidth: 820, paddingBlock: "60px 84px" }}><p className="eyebrow">POLICY / PRIVACY</p><h1 className="article-title">Privacy policy</h1><div className="demo-notice">Draft policy. Review and update this page to reflect the services, data retention, and legal requirements for your launch.</div><section className="article-section"><h2>Information you provide</h2><p>Contact and newsletter forms may collect information you submit, such as your name, email, subject, and message. These integrations remain inactive until configured.</p></section><section className="article-section"><h2>How information is used</h2><p>Submitted information is intended to respond to enquiries and deliver requested updates. Add accurate retention, access, and deletion details before enabling these forms.</p></section><section className="article-section"><h2>Third-party services</h2><p>This site may use hosting, database, email, and analytics providers after configuration. Their names and relevant policies must be listed before launch.</p></section><section className="article-section"><h2>Contact</h2><p>Configure a contact address before publishing this policy.</p></section></article><SiteFooter /></main>;
}
