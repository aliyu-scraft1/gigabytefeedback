import { createClient } from "@supabase/supabase-js";
import { DEMO_REVIEWS, DEMO_TUTORIALS, type Review, type Tutorial } from "@/app/lib/content";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const contentBackendConfigured = Boolean(supabaseUrl && supabaseKey);

function publicClient() {
  if (!supabaseUrl || !supabaseKey) return null;
  return createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false, autoRefreshToken: false } });
}

function reviewFromRow(row: Record<string, unknown>): Review {
  return {
    id: String(row.id),
    productName: String(row.product_name ?? ""),
    slug: String(row.slug ?? ""),
    category: row.category as Review["category"],
    summary: String(row.summary ?? ""),
    description: String(row.description ?? ""),
    intendedAudience: String(row.intended_audience ?? ""),
    whoShouldTry: String(row.who_should_try ?? ""),
    whoMightNotBenefit: String(row.who_might_not_benefit ?? ""),
    finalVerdict: String(row.final_verdict ?? ""),
    features: Array.isArray(row.features) ? row.features.map(String) : [],
    pros: Array.isArray(row.pros) ? row.pros.map(String) : [],
    cons: Array.isArray(row.cons) ? row.cons.map(String) : [],
    testingNotes: String(row.testing_notes ?? ""),
    pricingModel: row.pricing_model as Review["pricingModel"],
    pricingDetails: String(row.pricing_details ?? ""),
    officialUrl: String(row.official_url ?? ""),
    thumbnailUrl: String(row.thumbnail_url ?? ""),
    screenshots: Array.isArray(row.screenshots) ? row.screenshots.map(String) : [],
    ratings: row.ratings && typeof row.ratings === "object" ? row.ratings as Review["ratings"] : {},
    tags: Array.isArray(row.tags) ? row.tags.map(String) : [],
    publicationStatus: row.publication_status as Review["publicationStatus"],
    featured: Boolean(row.featured),
    isDemo: Boolean(row.is_demo),
    publishedAt: typeof row.published_at === "string" ? row.published_at : undefined,
  };
}

function tutorialFromRow(row: Record<string, unknown>): Tutorial {
  return {
    slug: String(row.slug ?? ""),
    title: String(row.title ?? ""),
    category: String(row.category ?? ""),
    summary: String(row.summary ?? ""),
    body: Array.isArray(row.body) ? row.body.map(String) : [],
  };
}

export async function getPublishedReviews(): Promise<{ reviews: Review[]; source: "database" | "demo"; error?: string }> {
  const client = publicClient();
  if (!client) return { reviews: DEMO_REVIEWS, source: "demo" };
  const { data, error } = await client.from("reviews").select("*").eq("publication_status", "published").order("updated_at", { ascending: false });
  if (error) return { reviews: DEMO_REVIEWS, source: "demo", error: "The review database is not ready. Showing demonstration content." };
  return { reviews: (data ?? []).map((row) => reviewFromRow(row as Record<string, unknown>)), source: "database" };
}

export async function getPublishedTutorials(): Promise<{ tutorials: Tutorial[]; source: "database" | "demo"; error?: string }> {
  const client = publicClient();
  if (!client) return { tutorials: DEMO_TUTORIALS, source: "demo" };
  const { data, error } = await client.from("tutorials").select("*").eq("publication_status", "published").order("updated_at", { ascending: false });
  if (error) return { tutorials: DEMO_TUTORIALS, source: "demo", error: "The tutorial database is not ready. Showing demonstration content." };
  return { tutorials: (data ?? []).map((row) => tutorialFromRow(row as Record<string, unknown>)), source: "database" };
}

export async function getReviewBySlug(slug: string) {
  const result = await getPublishedReviews();
  return result.reviews.find((review) => review.slug === slug) ?? null;
}

export async function getTutorialBySlug(slug: string) {
  const result = await getPublishedTutorials();
  return result.tutorials.find((tutorial) => tutorial.slug === slug) ?? null;
}
