"use client";

import { Filter, Search } from "lucide-react";
import { useMemo, useState } from "react";
import type { Review, ReviewCategory } from "@/app/lib/content";
import { ReviewCard } from "@/app/components/review-card";

export function ReviewExplorer({
  reviews,
  categories,
  initialQuery = "",
  initialCategory = "all",
}: {
  reviews: Review[];
  categories: ReviewCategory[];
  initialQuery?: string;
  initialCategory?: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [pricing, setPricing] = useState("all");
  const [audience, setAudience] = useState("all");

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return reviews.filter((review) => {
      const searchable = [review.productName, review.category, review.summary, ...review.tags].join(" ").toLowerCase();
      return (!needle || searchable.includes(needle))
        && (category === "all" || review.category === category)
        && (pricing === "all" || review.pricingModel === pricing)
        && (audience === "all" || review.tags.includes(audience));
    });
  }, [reviews, query, category, pricing, audience]);

  function reset() {
    setQuery("");
    setCategory("all");
    setPricing("all");
    setAudience("all");
  }

  return (
    <div className="review-explorer" id="review-results">
      <div className="explorer-controls">
        <label className="search-box"><Search size={15} aria-hidden="true" /><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search names, categories, or purpose" aria-label="Search reviews" /></label>
        <label className="filter-control"><Filter size={14} aria-hidden="true" /><span className="sr-only">Category</span><select value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Filter by category"><option value="all">All categories</option>{categories.map((item) => <option value={item} key={item}>{item}</option>)}</select></label>
        <label className="filter-control"><span className="sr-only">Pricing</span><select value={pricing} onChange={(event) => setPricing(event.target.value)} aria-label="Filter by pricing model"><option value="all">Any pricing</option><option value="free">Free (verified)</option><option value="freemium">Freemium (verified)</option><option value="paid">Paid (verified)</option></select></label>
        <label className="filter-control"><span className="sr-only">Audience</span><select value={audience} onChange={(event) => setAudience(event.target.value)} aria-label="Filter by audience"><option value="all">All purposes</option><option value="beginner">Beginner</option><option value="student">Student</option><option value="business">Business</option><option value="creative">Creative</option></select></label>
      </div>
      <div className="result-count" aria-live="polite"><span>{filtered.length} {filtered.length === 1 ? "discovery" : "discoveries"}</span>{(query || category !== "all" || pricing !== "all" || audience !== "all") && <button className="reset-button" type="button" onClick={reset}>Clear filters</button>}</div>
      {filtered.length ? <div className="review-grid">{filtered.map((review, index) => <ReviewCard review={review} index={index} key={review.id} />)}</div> : <div className="empty-state">No discoveries match those filters. Try another search or clear the filters.</div>}
    </div>
  );
}
