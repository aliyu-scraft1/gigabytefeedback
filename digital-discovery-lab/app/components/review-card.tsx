import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { Review } from "@/app/lib/content";

const covers = ["cover-blue", "cover-violet", "cover-lime", "cover-coral", "cover-sky", "cover-gold"];

export function ReviewCard({ review, index = 0 }: { review: Review; index?: number }) {
  const mark = review.productName.split(/\s+/).slice(0, 2).map((word) => word[0]).join("");
  return (
    <article className="review-card">
      <div className={`review-cover ${covers[index % covers.length]}`}>
        <span className="product-mark" aria-label={`${review.productName} initials`}>{mark}</span>
        {review.thumbnailUrl && <Image className="product-thumbnail" src={review.thumbnailUrl} alt={`${review.productName} logo`} width={32} height={32} unoptimized />}
        {review.isDemo && <span className="demo-chip">DEMO CONTENT</span>}
      </div>
      <div className="review-card-body">
        <div className="review-card-meta"><span>{review.category}</span><span>{review.publishedAt ? `Published ${new Date(review.publishedAt).toLocaleDateString()}` : review.isDemo ? "Demo entry" : "Date pending"}</span></div>
        <h3>{review.productName}</h3>
        <p>{review.summary}</p>
        <div className="review-card-foot"><span>Ratings and pricing {review.isDemo ? "not verified" : "in review"}</span><Link href={`/reviews/${review.slug}`}>View review <ArrowUpRight size={13} aria-hidden="true" /></Link></div>
      </div>
    </article>
  );
}
