import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Compass, FlaskConical, ShieldCheck } from "lucide-react";
import { SiteFooter } from "@/app/components/site-footer";
import { SiteHeader } from "@/app/components/site-header";

export const metadata: Metadata = { title: "About the Lab", description: "The purpose and editorial principles of The Digital Discovery Lab." };

export default function AboutPage() {
  return (
    <main>
      <SiteHeader />
      <section className="page-width inner-hero"><p className="eyebrow">A NOTE FROM THE LAB</p><h1>Curiosity is a useful tool.</h1><p>The Digital Discovery Lab is an independent space for exploring AI tools, useful websites, creative software, and ideas worth sharing.</p></section>
      <section className="page-width content-section">
        <div className="article-layout" style={{ paddingTop: 0 }}>
          <div className="article-main">
            <section className="article-section"><h2>Why this exists</h2><p>The digital world is full of promises. This project is here to slow down, look closely, and help people make informed choices about the tools they try.</p></section>
            <section className="article-section"><h2>How discoveries are presented</h2><p>Published reviews will distinguish personal testing from publicly available product information. Demonstration entries are labeled, and ratings or pricing are not shown as verified until they have been researched.</p></section>
            <section className="article-section"><h2>Independence matters</h2><p>Products may be considered for review whether or not a partnership exists. Payment or affiliate relationships do not guarantee a positive review, and any such relationship will be disclosed.</p></section>
          </div>
          <aside className="article-sidebar"><h2>Our compass</h2><p><Compass size={15} aria-hidden="true" /> Stay curious.</p><p><FlaskConical size={15} aria-hidden="true" /> Test before telling.</p><p><ShieldCheck size={15} aria-hidden="true" /> Be clear about what is known.</p></aside>
        </div>
        <Link className="button button-primary" href="/reviews">Explore the demonstrations <ArrowUpRight size={15} aria-hidden="true" /></Link>
      </section>
      <SiteFooter />
    </main>
  );
}
