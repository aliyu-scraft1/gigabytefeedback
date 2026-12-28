import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/app/components/site-footer";
import { SiteHeader } from "@/app/components/site-header";
import { getPublishedTutorials, getTutorialBySlug } from "@/app/lib/reviews";
import { DEMO_TUTORIALS } from "@/app/lib/content";

export async function generateStaticParams() {
  return DEMO_TUTORIALS.map((tutorial) => ({ slug: tutorial.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const tutorial = DEMO_TUTORIALS.find((item) => item.slug === slug);
  return tutorial ? { title: tutorial.title, description: tutorial.summary } : { title: "Guide not found" };
}

export default async function TutorialPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tutorial = await getTutorialBySlug(slug);
  if (!tutorial) notFound();
  const { source } = await getPublishedTutorials();
  return (
    <main>
      <SiteHeader />
      <article className="page-width article-main" style={{ maxWidth: 820, paddingBlock: "60px 84px" }}>
        <Link className="text-link" href="/tutorials"><ArrowLeft size={14} aria-hidden="true" /> All tutorials</Link>
        <p className="eyebrow" style={{ marginTop: 28 }}>{tutorial.category} / DEMONSTRATION</p>
        <h1 className="article-title">{tutorial.title}</h1>
        <p className="article-summary">{tutorial.summary}</p>
        {source === "demo" && <div className="demo-notice">DEMONSTRATION GUIDE. This beginner example can be edited and expanded before publication.</div>}
        {tutorial.body.map((paragraph, index) => <section className="article-section" key={paragraph}><h2>Step {index + 1}</h2><p>{paragraph}</p></section>)}
      </article>
      <SiteFooter />
    </main>
  );
}
