import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SiteFooter } from "@/app/components/site-footer";
import { SiteHeader } from "@/app/components/site-header";
import { getPublishedTutorials } from "@/app/lib/reviews";

export const metadata: Metadata = { title: "Tutorials & Guides", description: "Beginner-friendly digital guides from The Digital Discovery Lab." };

export default async function TutorialsPage() {
  const result = await getPublishedTutorials();
  return (
    <main>
      <SiteHeader />
      <section className="page-width inner-hero"><p className="eyebrow">THE FIELD GUIDE</p><h1>Make the next thing easier.</h1><p>Short, beginner-friendly guides for trying digital tools, creating useful things, and learning as you go. These examples are demonstrations and can be expanded by an administrator.</p></section>
      <section className="page-width content-section">{result.error && <div className="status-panel">{result.error}</div>}<div className="tutorial-grid">{result.tutorials.map((tutorial, index) => <Link className="tutorial-item" href={`/tutorials/${tutorial.slug}`} key={tutorial.slug}><span className={`tutorial-number tutorial-tone-${(index % 3) + 1}`}>0{index + 1}</span><span className="tutorial-copy"><small>{result.source === "demo" ? "DEMONSTRATION GUIDE · " : "GUIDE · "}{tutorial.category.toUpperCase()}</small><strong>{tutorial.title}</strong><span>{tutorial.summary}</span></span><ArrowUpRight className="tutorial-arrow" size={18} aria-hidden="true" /></Link>)}</div></section>
      <SiteFooter />
    </main>
  );
}
