import type { Metadata } from "next";
import { SiteFooter } from "@/app/components/site-footer";
import { SiteHeader } from "@/app/components/site-header";

export const metadata: Metadata = { title: "Terms", description: "Terms for using The Digital Discovery Lab." };

export default function TermsPage() {
  return <main><SiteHeader /><article className="page-width article-main" style={{ maxWidth: 820, paddingBlock: "60px 84px" }}><p className="eyebrow">POLICY / TERMS</p><h1 className="article-title">Terms of use</h1><div className="demo-notice">Draft terms. Review these with appropriate legal guidance and update before launch.</div><section className="article-section"><h2>Editorial content</h2><p>Reviews and tutorials are provided for general information. Product details, availability, and pricing can change; confirm current information with the official provider.</p></section><section className="article-section"><h2>Demonstration content</h2><p>Content labeled demonstration is an example and does not represent verified testing, ratings, pricing, or endorsement.</p></section><section className="article-section"><h2>External links</h2><p>Links to official product websites leave this platform. Their content and policies are controlled by those providers.</p></section><section className="article-section"><h2>Updates</h2><p>These draft terms should be reviewed and replaced with the terms that apply to the published service.</p></section></article><SiteFooter /></main>;
}
