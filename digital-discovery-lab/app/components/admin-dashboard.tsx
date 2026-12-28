"use client";

import type { SupabaseClient } from "@supabase/supabase-js";
import { createLabBrowserClient } from "@/app/lib/supabase-browser";
import { ArrowUpRight, Eye, FilePlus2, LogOut, Save, Send, Trash2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { reviewCategories, type PublicationStatus, type ReviewCategory } from "@/app/lib/content";

type AdminReview = {
  id: string; product_name: string; slug: string; category: ReviewCategory; summary: string; description: string;
  features: string[]; pros: string[]; cons: string[]; testing_notes: string; ratings: Record<string, number>;
  pricing_model: "free" | "freemium" | "paid" | "unknown"; pricing_details: string; official_url: string;
  thumbnail_url: string; screenshots: string[]; tags: string[]; publication_status: PublicationStatus;
  featured: boolean; is_demo: boolean; published_at: string | null;
};

type AdminTutorial = { id: string; title: string; slug: string; category: string; summary: string; body: string[]; publication_status: PublicationStatus; is_demo: boolean; published_at: string | null };
type Tab = "reviews" | "tutorials" | "subscribers";

type ReviewDraft = Omit<AdminReview, "id" | "created_at" | "updated_at">;
type TutorialDraft = Omit<AdminTutorial, "id" | "created_at" | "updated_at">;

const blankReview: ReviewDraft = {
  product_name: "", slug: "", category: "AI tools", summary: "", description: "", features: [], pros: [], cons: [], testing_notes: "",
  ratings: {}, pricing_model: "unknown", pricing_details: "", official_url: "https://", thumbnail_url: "", screenshots: [], tags: [],
  publication_status: "draft", featured: false, is_demo: false, published_at: null,
};
const blankTutorial: TutorialDraft = { title: "", slug: "", category: "General", summary: "", body: [], publication_status: "draft", is_demo: false, published_at: null };
const ratingFields = [["easeOfUse", "Ease of use"], ["features", "Features"], ["valueForMoney", "Value for money"], ["performance", "Performance"], ["overall", "Overall experience"]] as const;

let cachedBrowserClient: SupabaseClient | null = null;
function getClient() {
  if (typeof window === "undefined") return null;
  cachedBrowserClient ??= createLabBrowserClient();
  return cachedBrowserClient;
}

function multiline(value: string) { return value.split("\n").map((line) => line.trim()).filter(Boolean); }
function asMultiline(value: string[] | undefined) { return value?.join("\n") ?? ""; }

export function AdminDashboard({ configured, newsletterConfigured }: { configured: boolean; newsletterConfigured: boolean }) {
  const [state, setState] = useState<"loading" | "unconfigured" | "signed-out" | "unauthorized" | "ready" | "error">(configured ? "loading" : "unconfigured");
  const [email, setEmail] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [password, setPassword] = useState("");
  const [tab, setTab] = useState<Tab>("reviews");
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [tutorials, setTutorials] = useState<AdminTutorial[]>([]);
  const [subscribers, setSubscribers] = useState<Array<{ id: string; email: string; created_at?: string; unsubscribed?: boolean }>>([]);
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [editingTutorialId, setEditingTutorialId] = useState<string | null>(null);
  const [review, setReview] = useState<ReviewDraft>(blankReview);
  const [tutorial, setTutorial] = useState<TutorialDraft>(blankTutorial);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function reloadContent(client: SupabaseClient) {
    const [reviewResult, tutorialResult] = await Promise.all([
      client.from("reviews").select("*").order("updated_at", { ascending: false }),
      client.from("tutorials").select("*").order("updated_at", { ascending: false }),
    ]);
    if (reviewResult.error || tutorialResult.error) {
      setError("Could not load the CMS. Check that database/schema.sql ran successfully and this user is in digital_discovery_admins.");
      setState("error");
      return;
    }
    setReviews((reviewResult.data ?? []) as unknown as AdminReview[]);
    setTutorials((tutorialResult.data ?? []) as unknown as AdminTutorial[]);
    setError("");
    setState("ready");
  }

  useEffect(() => {
    if (!configured) return;
    let active = true;
    void fetch("/api/admin/session", { cache: "no-store" }).then(async (response) => {
      const result = await response.json() as { authenticated?: boolean; unauthorized?: boolean; email?: string };
      if (!active) return;
      if (response.status === 403 || result.unauthorized) { setState("unauthorized"); return; }
      if (!result.authenticated) { setState("signed-out"); return; }
      setUserEmail(result.email ?? "");
      const client = getClient();
      if (client) await reloadContent(client);
    }).catch(() => { if (active) { setError("Could not check your session. Try refreshing this page."); setState("error"); } });
    return () => { active = false; };
  }, [configured]);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError(""); setMessage("");
    try {
      const client = getClient();
      if (!client) throw new Error("Supabase is not configured.");
      const result = await client.auth.signInWithPassword({ email: email.trim(), password });
      if (result.error) throw new Error("Sign-in failed. Check your account details.");
      const session = await fetch("/api/admin/session", { cache: "no-store" });
      if (session.status === 403) {
        await client.auth.signOut();
        setState("unauthorized");
        return;
      }
      const sessionData = await session.json() as { email?: string; authenticated?: boolean };
      if (!sessionData.authenticated) throw new Error("Could not verify your admin session. Check Supabase URL and cookie settings.");
      setUserEmail(sessionData.email ?? email.trim());
      await reloadContent(client);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to sign in.");
      setState("signed-out");
    } finally { setBusy(false); }
  }

  async function signOut() {
    await getClient()?.auth.signOut();
    setUserEmail(""); setState("signed-out"); setReviews([]); setTutorials([]);
  }

  async function loadSubscribers() {
    setBusy(true); setError(""); setMessage("");
    try {
      const response = await fetch("/api/admin/subscribers", { cache: "no-store" });
      const result = await response.json() as { subscribers?: typeof subscribers; message?: string };
      if (!response.ok) throw new Error(result.message || "Subscriber list could not be loaded.");
      setSubscribers(result.subscribers ?? []);
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Subscriber list could not be loaded."); }
    finally { setBusy(false); }
  }

  function startNewReview() { setReview({ ...blankReview }); setEditingReviewId(null); setMessage(""); setError(""); }
  function editReview(item: AdminReview) { setReview({ ...item, ratings: item.ratings ?? {} }); setEditingReviewId(item.id); setMessage(""); setError(""); }
  function startNewTutorial() { setTutorial({ ...blankTutorial }); setEditingTutorialId(null); setMessage(""); setError(""); }
  function editTutorial(item: AdminTutorial) { setTutorial({ ...item }); setEditingTutorialId(item.id); setMessage(""); setError(""); }

  function validateSlug(slug: string) { return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug); }
  function parseRatings(ratings: Record<string, number>) {
    const clean: Record<string, number> = {};
    for (const [key, value] of Object.entries(ratings)) if (Number.isFinite(value) && value >= 1 && value <= 5) clean[key] = value;
    return clean;
  }

  async function saveReview(status: PublicationStatus) {
    setBusy(true); setError(""); setMessage("");
    try {
      const client = getClient();
      if (!client) throw new Error("Supabase is not configured.");
      if (!review.product_name.trim() || !review.summary.trim() || !validateSlug(review.slug)) throw new Error("Add a product name and summary, and use a lowercase hyphenated slug.");
      let officialUrl: URL;
      try { officialUrl = new URL(review.official_url); } catch { throw new Error("Enter a valid official website URL."); }
      if (officialUrl.protocol !== "https:" && officialUrl.protocol !== "http:") throw new Error("Official product links must use HTTPS or HTTP.");

      const now = new Date().toISOString();
      const payload = {
        product_name: review.product_name.trim(), slug: review.slug.trim(), category: review.category,
        summary: review.summary.trim(), description: review.description.trim(), features: review.features,
        pros: review.pros, cons: review.cons, testing_notes: review.testing_notes.trim(), ratings: parseRatings(review.ratings),
        pricing_model: review.pricing_model, pricing_details: review.pricing_details.trim(), official_url: officialUrl.toString(),
        thumbnail_url: review.thumbnail_url.trim(), screenshots: review.screenshots, tags: review.tags,
        publication_status: status, featured: review.featured, is_demo: review.is_demo,
        published_at: status === "published" ? review.published_at ?? now : null, updated_at: now,
      };
      const result = editingReviewId
        ? await client.from("reviews").update(payload).eq("id", editingReviewId)
        : await client.from("reviews").insert(payload);
      if (result.error) throw new Error(result.error.message.includes("digital_discovery_admins") ? "This account is not authorized to manage content." : "Could not save the review. Check the database schema and required fields.");
      setMessage(status === "published" ? "Review published." : status === "draft" ? "Draft saved." : "Review updated.");
      await reloadContent(client);
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Could not save review."); }
    finally { setBusy(false); }
  }

  async function removeReview(id: string) {
    if (!window.confirm("Delete this review? This cannot be undone.")) return;
    setBusy(true); setError("");
    const client = getClient();
    if (!client) { setBusy(false); return; }
    const result = await client.from("reviews").delete().eq("id", id);
    if (result.error) setError("Could not delete the review. Check admin authorization.");
    else { setMessage("Review deleted."); await reloadContent(client); if (editingReviewId === id) startNewReview(); }
    setBusy(false);
  }

  async function uploadThumbnail(file: File | undefined) {
    if (!file) return;
    if (!new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]).has(file.type) || file.size > 5 * 1024 * 1024) {
      setError("Choose a JPG, PNG, WebP, or AVIF image under 5 MB."); return;
    }
    const client = getClient();
    if (!client) return;
    setBusy(true); setError("");
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
    const path = `${review.slug || "draft"}/${crypto.randomUUID()}-${safeName}`;
    const result = await client.storage.from("review-thumbnails").upload(path, file, { contentType: file.type, upsert: false });
    if (result.error) setError("Upload failed. Confirm the review-thumbnails bucket exists and this account is an admin.");
    else {
      const publicUrl = client.storage.from("review-thumbnails").getPublicUrl(result.data.path).data.publicUrl;
      setReview((current) => ({ ...current, thumbnail_url: publicUrl }));
      setMessage("Thumbnail uploaded.");
    }
    setBusy(false);
  }

  async function saveTutorial(status: PublicationStatus) {
    setBusy(true); setError(""); setMessage("");
    try {
      const client = getClient();
      if (!client) throw new Error("Supabase is not configured.");
      if (!tutorial.title.trim() || !tutorial.summary.trim() || !tutorial.body.length || !validateSlug(tutorial.slug)) throw new Error("Add a title, summary, at least one guide step, and a lowercase hyphenated slug.");
      const now = new Date().toISOString();
      const payload = { title: tutorial.title.trim(), slug: tutorial.slug.trim(), category: tutorial.category.trim() || "General", summary: tutorial.summary.trim(), body: tutorial.body, publication_status: status, is_demo: tutorial.is_demo, published_at: status === "published" ? tutorial.published_at ?? now : null, updated_at: now };
      const result = editingTutorialId ? await client.from("tutorials").update(payload).eq("id", editingTutorialId) : await client.from("tutorials").insert(payload);
      if (result.error) throw new Error("Could not save the guide. Check the database schema and admin authorization.");
      setMessage(status === "published" ? "Guide published." : "Draft saved.");
      await reloadContent(client);
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Could not save guide."); }
    finally { setBusy(false); }
  }

  async function removeTutorial(id: string) {
    if (!window.confirm("Delete this guide? This cannot be undone.")) return;
    const client = getClient();
    if (!client) return;
    setBusy(true); setError("");
    const result = await client.from("tutorials").delete().eq("id", id);
    if (result.error) setError("Could not delete the guide. Check admin authorization.");
    else { setMessage("Guide deleted."); await reloadContent(client); if (editingTutorialId === id) startNewTutorial(); }
    setBusy(false);
  }

  if (state === "unconfigured") return <section className="page-width content-section"><div className="status-panel">The CMS is not connected yet. Create a dedicated Supabase project, run <code>database/schema.sql</code>, and set <code>NEXT_PUBLIC_SUPABASE_URL</code> and <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>.</div></section>;
  if (state === "loading") return <section className="page-width content-section"><p className="form-message" role="status">Checking secure admin session…</p></section>;
  if (state === "signed-out" || state === "unauthorized") return (
    <section className="page-width content-section"><div className="admin-login form-panel"><h2>{state === "unauthorized" ? "Admin access required" : "Sign in to the content studio"}</h2><p className="form-message">{state === "unauthorized" ? "This account is not on the database admin allowlist. Add its Supabase user ID to digital_discovery_admins." : "Sign in with the account you added to the Supabase admin allowlist."}</p><form onSubmit={signIn}><div className="form-field"><label htmlFor="admin-email">Email</label><input id="admin-email" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required /></div><div className="form-field" style={{ marginTop: 14 }}><label htmlFor="admin-password">Password</label><input id="admin-password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required /></div>{error && <p className="form-message error" role="alert">{error}</p>}<button className="button button-primary" style={{ marginTop: 18 }} type="submit" disabled={busy}>{busy ? "Signing in…" : "Sign in securely"}</button></form></div></section>
  );
  if (state === "error") return <section className="page-width content-section"><div className="status-panel" role="alert">{error}</div></section>;

  return (
    <section className="page-width admin-layout">
      <aside><div className="admin-nav" role="tablist" aria-label="Content types"><button role="tab" aria-selected={tab === "reviews"} onClick={() => { setTab("reviews"); setMessage(""); setError(""); }}>Reviews</button><button role="tab" aria-selected={tab === "tutorials"} onClick={() => { setTab("tutorials"); setMessage(""); setError(""); }}>Tutorials</button><button role="tab" aria-selected={tab === "subscribers"} disabled={!newsletterConfigured} title={newsletterConfigured ? "View newsletter subscribers" : "Configure RESEND_API_KEY and RESEND_AUDIENCE_ID to enable"} onClick={() => { setTab("subscribers"); void loadSubscribers(); }}>Subscribers</button></div></aside>
      <div className="admin-content">
        <div className="admin-toolbar"><div><h2>{tab === "reviews" ? "Review library" : "Tutorial library"}</h2><p className="form-message">Signed in as {userEmail}</p></div><button className="button button-quiet" type="button" onClick={signOut}><LogOut size={14} aria-hidden="true" /> Sign out</button></div>
        {error && <p className="form-message error" role="alert">{error}</p>}{message && <p className="form-message success" role="status">{message}</p>}
        {tab === "subscribers" ? (
          <section className="admin-subscriber-view"><h3>Newsletter subscribers</h3><p className="form-message">Addresses are retrieved from the configured Resend audience and are visible only to an authorized admin.</p>{busy ? <p className="form-message" role="status">Loading subscribers…</p> : subscribers.length ? <div className="table-scroll"><table className="admin-table"><thead><tr><th>Email</th><th>Joined</th><th>Status</th></tr></thead><tbody>{subscribers.map((subscriber) => <tr key={subscriber.id}><td>{subscriber.email}</td><td>{subscriber.created_at ? new Date(subscriber.created_at).toLocaleDateString() : "—"}</td><td>{subscriber.unsubscribed ? "Unsubscribed" : "Subscribed"}</td></tr>)}</tbody></table></div> : <p className="empty-state">No subscriber records returned.</p>}</section>
        ) : tab === "reviews" ? (
          <div className="admin-workspace">
            <div className="admin-list"><div className="admin-list-heading"><h3>All reviews ({reviews.length})</h3><button type="button" className="icon-button" onClick={startNewReview} aria-label="Create new review" title="Create new review"><FilePlus2 size={17} /></button></div>{reviews.map((item) => <div className={`admin-list-item${editingReviewId === item.id ? " is-active" : ""}`} key={item.id}><button type="button" onClick={() => editReview(item)}><strong>{item.product_name}</strong><small>{item.category} · {item.publication_status}</small></button><button className="delete-icon" type="button" onClick={() => void removeReview(item.id)} aria-label={`Delete ${item.product_name}`}><Trash2 size={14} /></button></div>)}</div>
            <div className="admin-editor-area">
              <div className="admin-list-heading"><h3>{editingReviewId ? "Edit review" : "New review"}</h3><button type="button" className="text-link" onClick={() => setMessage(review.product_name ? `Preview ready: ${review.product_name}.` : "Add a product name to preview.")}><Eye size={15} /> Preview</button></div>
              <div className="admin-editor">
                <div className="form-field"><label htmlFor="product-name">Product name</label><input id="product-name" value={review.product_name} maxLength={140} onChange={(event) => setReview({ ...review, product_name: event.target.value })} /></div>
                <div className="form-field"><label htmlFor="review-slug">URL slug</label><input id="review-slug" value={review.slug} onChange={(event) => setReview({ ...review, slug: event.target.value })} placeholder="product-name" /></div>
                <div className="form-field"><label htmlFor="review-category">Category</label><select id="review-category" value={review.category} onChange={(event) => setReview({ ...review, category: event.target.value as ReviewCategory })}>{reviewCategories.map((category) => <option key={category}>{category}</option>)}</select></div>
                <div className="form-field"><label htmlFor="pricing-model">Pricing model</label><select id="pricing-model" value={review.pricing_model} onChange={(event) => setReview({ ...review, pricing_model: event.target.value as ReviewDraft["pricing_model"] })}><option value="unknown">Not verified</option><option value="free">Free (verified)</option><option value="freemium">Freemium (verified)</option><option value="paid">Paid (verified)</option></select></div>
                <div className="form-field full"><label htmlFor="review-summary">Short summary</label><textarea id="review-summary" rows={2} maxLength={500} value={review.summary} onChange={(event) => setReview({ ...review, summary: event.target.value })} /></div>
                <div className="form-field full"><label htmlFor="review-description">What the product does / who it is for</label><textarea id="review-description" rows={3} value={review.description} onChange={(event) => setReview({ ...review, description: event.target.value })} /></div>
                <div className="form-field"><label htmlFor="review-features">Features (one per line)</label><textarea id="review-features" rows={4} value={asMultiline(review.features)} onChange={(event) => setReview({ ...review, features: multiline(event.target.value) })} /></div>
                <div className="form-field"><label htmlFor="review-pricing">Pricing and plan limits (verified source)</label><textarea id="review-pricing" rows={4} value={review.pricing_details} onChange={(event) => setReview({ ...review, pricing_details: event.target.value })} /></div>
                <div className="form-field"><label htmlFor="review-pros">Advantages (one per line)</label><textarea id="review-pros" rows={3} value={asMultiline(review.pros)} onChange={(event) => setReview({ ...review, pros: multiline(event.target.value) })} /></div>
                <div className="form-field"><label htmlFor="review-cons">Disadvantages (one per line)</label><textarea id="review-cons" rows={3} value={asMultiline(review.cons)} onChange={(event) => setReview({ ...review, cons: multiline(event.target.value) })} /></div>
                <div className="form-field full"><label htmlFor="testing-notes">Personal testing notes (say when not tested)</label><textarea id="testing-notes" rows={4} value={review.testing_notes} onChange={(event) => setReview({ ...review, testing_notes: event.target.value })} /></div>
                <div className="rating-editor form-field full"><span>Ratings (leave blank until tested)</span><div className="rating-fields">{ratingFields.map(([key, label]) => <label key={key} htmlFor={`rating-${key}`}>{label}<input id={`rating-${key}`} type="number" min="1" max="5" step="0.1" value={review.ratings[key] ?? ""} onChange={(event) => { const ratings = { ...review.ratings }; if (event.target.value === "") delete ratings[key]; else ratings[key] = Number(event.target.value); setReview({ ...review, ratings }); }} /></label>)}</div></div>
                <div className="form-field"><label htmlFor="official-url">Official product website</label><input id="official-url" type="url" value={review.official_url} onChange={(event) => setReview({ ...review, official_url: event.target.value })} /></div>
                <div className="form-field"><label htmlFor="thumbnail-upload">Thumbnail (image, max 5 MB)</label><input id="thumbnail-upload" type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={(event) => void uploadThumbnail(event.target.files?.[0])} /><small className="form-message">{review.thumbnail_url ? <a href={review.thumbnail_url} target="_blank" rel="noreferrer">Preview uploaded image</a> : "Upload requires configured Supabase Storage."}</small></div>
                <div className="form-field full"><label htmlFor="screenshots">Screenshot URLs (one per line)</label><textarea id="screenshots" rows={3} value={asMultiline(review.screenshots)} onChange={(event) => setReview({ ...review, screenshots: multiline(event.target.value) })} /></div>
                <div className="form-field"><label className="check-field"><input type="checkbox" checked={review.featured} onChange={(event) => setReview({ ...review, featured: event.target.checked })} /> Feature on the homepage</label></div>
                <div className="form-field"><label className="check-field"><input type="checkbox" checked={review.is_demo} onChange={(event) => setReview({ ...review, is_demo: event.target.checked })} /> Mark as demonstration content</label></div>
              </div>
              <div className="admin-preview"><small>PREVIEW</small><h3>{review.product_name || "Your product title"}</h3><p>{review.summary || "Your summary will appear here."}</p><span>{review.category} · {review.is_demo ? "Demonstration" : "Editorial content"} · {review.ratings.overall ? `${review.ratings.overall}/5` : "No rating entered"}</span></div>
              <div className="admin-actions"><button className="button button-quiet" type="button" onClick={() => void saveReview("draft")} disabled={busy}><Save size={14} /> Save draft</button><button className="button button-primary" type="button" onClick={() => void saveReview("published")} disabled={busy}><Send size={14} /> Publish</button>{editingReviewId && <button className="button button-quiet" type="button" onClick={() => void saveReview("unpublished")} disabled={busy}>Unpublish</button>}</div>
            </div>
          </div>
        ) : (
          <div className="admin-workspace">
            <div className="admin-list"><div className="admin-list-heading"><h3>All guides ({tutorials.length})</h3><button type="button" className="icon-button" onClick={startNewTutorial} aria-label="Create new tutorial" title="Create new tutorial"><FilePlus2 size={17} /></button></div>{tutorials.map((item) => <div className={`admin-list-item${editingTutorialId === item.id ? " is-active" : ""}`} key={item.id}><button type="button" onClick={() => editTutorial(item)}><strong>{item.title}</strong><small>{item.category} · {item.publication_status}</small></button><button className="delete-icon" type="button" onClick={() => void removeTutorial(item.id)} aria-label={`Delete ${item.title}`}><Trash2 size={14} /></button></div>)}</div>
            <div className="admin-editor-area"><div className="admin-list-heading"><h3>{editingTutorialId ? "Edit guide" : "New guide"}</h3><Link className="text-link" href={tutorial.slug ? `/tutorials/${tutorial.slug}` : "/tutorials"} target="_blank"><Eye size={15} /> Preview <ArrowUpRight size={13} /></Link></div>
              <div className="admin-editor"><div className="form-field"><label htmlFor="tutorial-title">Title</label><input id="tutorial-title" value={tutorial.title} onChange={(event) => setTutorial({ ...tutorial, title: event.target.value })} /></div><div className="form-field"><label htmlFor="tutorial-slug">URL slug</label><input id="tutorial-slug" value={tutorial.slug} onChange={(event) => setTutorial({ ...tutorial, slug: event.target.value })} /></div><div className="form-field"><label htmlFor="tutorial-category">Category</label><input id="tutorial-category" value={tutorial.category} onChange={(event) => setTutorial({ ...tutorial, category: event.target.value })} /></div><div className="form-field"><label className="check-field"><input type="checkbox" checked={tutorial.is_demo} onChange={(event) => setTutorial({ ...tutorial, is_demo: event.target.checked })} /> Mark as demonstration content</label></div><div className="form-field full"><label htmlFor="tutorial-summary">Summary</label><textarea id="tutorial-summary" rows={2} value={tutorial.summary} onChange={(event) => setTutorial({ ...tutorial, summary: event.target.value })} /></div><div className="form-field full"><label htmlFor="tutorial-body">Guide steps (one paragraph per line)</label><textarea id="tutorial-body" rows={9} value={asMultiline(tutorial.body)} onChange={(event) => setTutorial({ ...tutorial, body: multiline(event.target.value) })} /></div></div>
              <div className="admin-preview"><small>PREVIEW</small><h3>{tutorial.title || "Your guide title"}</h3><p>{tutorial.summary || "Your summary will appear here."}</p><span>{tutorial.category} · {tutorial.body.length} steps</span></div>
              <div className="admin-actions"><button className="button button-quiet" type="button" onClick={() => void saveTutorial("draft")} disabled={busy}><Save size={14} /> Save draft</button><button className="button button-primary" type="button" onClick={() => void saveTutorial("published")} disabled={busy}><Send size={14} /> Publish</button>{editingTutorialId && <button className="button button-quiet" type="button" onClick={() => void saveTutorial("unpublished")} disabled={busy}>Unpublish</button>}</div>
            </div>
          </div>
        )}
        <div className="admin-footer-note">Content is protected by Supabase Auth and database row-level security. Never use a service-role key in this browser app.</div>
      </div>
    </section>
  );
}
