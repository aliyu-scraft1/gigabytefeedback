import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { notFound } from "next/navigation";
import { ReviewCard } from "@/app/components/review-card";
import { SiteFooter } from "@/app/components/site-footer";
import { SiteHeader } from "@/app/components/site-header";
import { getPublishedReviews, getReviewBySlug } from "@/app/lib/reviews";
import { DEMO_REVIEWS } from "@/app/lib/content";

export async function generateStaticParams() {
  return DEMO_REVIEWS.map((review) => ({ slug: review.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const review = DEMO_REVIEWS.find((item) => item.slug === slug);
  return review ? { title: review.productName, description: review.summary } : { title: "Review not found" };
}

export default async function ReviewPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const review = await getReviewBySlug(slug);
  if (!review) notFound();
  const { reviews } = await getPublishedReviews();
  const related = reviews.filter((item) => item.slug !== review.slug && item.category === review.category).slice(0, 2);
  const sections = [
    ["What it does", review.description],
    ["Who it is designed for", review.intendedAudience || `People exploring ${review.category.toLowerCase()}; verify fit against the current official product information.`],
    ["Main features", review.features.join(". ") + (review.features.length ? "." : "No verified feature notes have been added yet.")],
    ["How to try it", "Visit the official product website, review its current terms and privacy information, and test it with a low-risk task before relying on it."],
    ["Testing notes", review.testingNotes],
    ["What I liked", review.pros.length ? review.pros.join(". ") : "No personal testing notes have been entered for this demonstration."],
    ["What I did not like", review.cons.length ? review.cons.join(". ") : "No personal testing notes have been entered for this demonstration."],
    ["Pricing and free-plan limits", review.pricingDetails],
    ["Privacy and safety", "Review the official privacy policy and data controls before sharing personal, student, client, or business information. No independent privacy audit is claimed here."],
    ["Who should try it", review.whoShouldTry || "No recommendation entered yet."],
    ["Who may not benefit", review.whoMightNotBenefit || "No audience exclusions entered yet."],
    ["Final verdict", review.finalVerdict || (review.isDemo ? "Demonstration page only. A real verdict will be added after hands-on testing and editorial review." : "Verdict pending editorial review.")],
  ] as const;

  return (
    <main>
      <SiteHeader />
      <div className="page-width article-layout">
        <article className="article-main">
          <Link className="text-link" href="/reviews"><ArrowLeft size={14} aria-hidden="true" /> Back to reviews</Link>
          <p className="eyebrow" style={{ marginTop: 28 }}>{review.category} / {review.publicationStatus}</p>
          <h1 className="article-title">{review.productName}</h1>
          <p className="article-summary">{review.summary}</p>
          {review.isDemo && <div className="demo-notice"><strong>DEMONSTRATION REVIEW.</strong> This entry is a layout example, not a claim of personal testing. Ratings, pricing, advantages, and disadvantages have not been verified.</div>}
          {sections.map(([heading, content]) => <section className="article-section" key={heading}><h2>{heading}</h2><p>{content}</p></section>)}
          <section className="article-section"><h2>Ratings</h2>{Object.keys(review.ratings).length ? <div className="rating-display">{(["easeOfUse", "features", "valueForMoney", "performance", "overall"] as const).filter((key) => typeof review.ratings[key] === "number").map((key) => <div key={key}><span>{({ easeOfUse: "Ease of use", features: "Features", valueForMoney: "Value for money", performance: "Performance", overall: "Overall experience" })[key]}</span><strong>{review.ratings[key]}/5</strong></div>)}</div> : <p>No ratings entered. Scores are added only after documented testing.</p>}</section>
          <section className="article-section"><h2>Should you try it?</h2><p>Use the official site to review current availability and requirements. This demonstration entry does not make a recommendation based on personal testing.</p></section>
        </article>
        <aside className="article-sidebar">
          <h2>Product details</h2>
          <p className="form-message">{review.category} · Demonstration content</p>
          <Link className="button button-primary" href={review.officialUrl} target="_blank" rel="noopener noreferrer">Official website <ArrowUpRight size={14} aria-hidden="true" /></Link>
          <div className="article-section"><h2>Related reviews</h2>{related.length ? related.map((item) => <Link key={item.id} href={`/reviews/${item.slug}`}>{item.productName}</Link>) : <Link href="/reviews">Browse all demonstrations</Link>}</div>
        </aside>
      </div>
      {related.length > 0 && <section className="page-width content-section"><div className="section-heading"><h2>More to explore</h2></div><div className="review-grid">{related.map((item, index) => <ReviewCard review={item} index={index} key={item.id} />)}</div></section>}
      <SiteFooter />
    </main>
  );
}
