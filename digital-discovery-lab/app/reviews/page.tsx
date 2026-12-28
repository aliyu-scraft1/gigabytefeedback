import type { Metadata } from "next";
import { ReviewExplorer } from "@/app/components/review-explorer";
import { SiteFooter } from "@/app/components/site-footer";
import { SiteHeader } from "@/app/components/site-header";
import { reviewCategories, type ReviewCategory } from "@/app/lib/content";
import { getPublishedReviews } from "@/app/lib/reviews";

export const metadata: Metadata = { title: "Reviews", description: "Search and filter digital tool demonstrations from The Digital Discovery Lab." };

export default async function ReviewsPage({ searchParams }: { searchParams: Promise<{ q?: string | string[]; category?: string | string[] }> }) {
  const params = await searchParams;
  const initialQuery = typeof params.q === "string" ? params.q : "";
  const requestedCategory = typeof params.category === "string" ? params.category : "all";
  const initialCategory = reviewCategories.includes(requestedCategory as ReviewCategory) ? requestedCategory : "all";
  const result = await getPublishedReviews();

  return (
    <main>
      <SiteHeader />
      <section className="page-width inner-hero">
        <p className="eyebrow">THE COLLECTION</p>
        <h1>Reviews &amp; discoveries</h1>
        <p>Search by name, category, purpose, or keyword. Demonstration entries are clearly marked; ratings and pricing remain unverified until real research is added.</p>
      </section>
      <section className="page-width content-section">
        {result.error && <div className="status-panel">{result.error}</div>}
        <ReviewExplorer reviews={result.reviews} categories={reviewCategories} initialQuery={initialQuery} initialCategory={initialCategory} />
      </section>
      <SiteFooter />
    </main>
  );
}
