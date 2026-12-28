import type { Metadata } from "next";
import { SiteFooter } from "@/app/components/site-footer";
import { SiteHeader } from "@/app/components/site-header";

export const metadata: Metadata = { title: "Affiliate Disclosure", description: "How The Digital Discovery Lab will disclose affiliate relationships." };

export default function AffiliateDisclosurePage() {
  return <main><SiteHeader /><article className="page-width article-main" style={{ maxWidth: 820, paddingBlock: "60px 84px" }}><p className="eyebrow">POLICY / TRANSPARENCY</p><h1 className="article-title">Affiliate disclosure</h1><section className="article-section"><h2>Clear recommendations</h2><p>If a link or partnership provides compensation, that relationship will be clearly disclosed near the relevant recommendation. Commercial relationships do not guarantee positive coverage, a particular rating, or publication.</p></section><section className="article-section"><h2>Current status</h2><p>No affiliate relationship is claimed by this demonstration platform. Update this disclosure whenever relationships are introduced.</p></section></article><SiteFooter /></main>;
}
