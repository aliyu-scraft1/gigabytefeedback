import Link from "next/link";
import { ArrowDown, ArrowUpRight, Compass, Sparkles } from "lucide-react";
import { NewsletterForm } from "@/app/components/newsletter-form";
import { ReviewCard } from "@/app/components/review-card";
import { ReviewExplorer } from "@/app/components/review-explorer";
import { SiteFooter } from "@/app/components/site-footer";
import { SiteHeader } from "@/app/components/site-header";
import { reviewCategories } from "@/app/lib/content";
import { getPublishedReviews, getPublishedTutorials } from "@/app/lib/reviews";

export default async function Home() {
  const [reviewResult, tutorialResult] = await Promise.all([getPublishedReviews(), getPublishedTutorials()]);
  const featuredReviews = reviewResult.reviews.filter((review) => review.featured).slice(0, 3);

  return (
    <main>
      <SiteHeader />
      <section className="hero-section page-width">
        <div className="hero-copy">
          <p className="eyebrow"><Sparkles size={14} aria-hidden="true" /> Independent digital curiosity</p>
          <h1>Discover the digital tools <span>everyone should know about.</span></h1>
          <p className="hero-description">We explore AI tools, useful websites, and creative apps so you can discover what works, what doesn&apos;t, and what&apos;s worth your time.</p>
          <div className="hero-actions">
            <Link className="button button-primary" href="#discover">Explore reviews <ArrowDown size={16} aria-hidden="true" /></Link>
            <Link className="button button-quiet" href="/reviews?category=AI%20tools">Discover AI tools <ArrowUpRight size={16} aria-hidden="true" /></Link>
          </div>
          <div className="hero-note"><span className="live-mark" /> Curious by nature. Honest by design.</div>
        </div>
        <div className="hero-art" aria-label="Illustrated digital discovery workspace">
          <div className="art-topline"><span>FIELD NOTES / 001</span><span>THE OPEN WEB</span></div>
          <div className="art-orbit orbit-one" aria-hidden="true" />
          <div className="art-orbit orbit-two" aria-hidden="true" />
          <div className="art-core"><Compass size={66} strokeWidth={1.1} aria-hidden="true" /><span>FIND<br />YOUR<br />NEXT TOOL</span></div>
          <div className="art-label label-ai"><span className="art-icon violet">✳</span><span><b>AI TOOLS</b><small>New ways to think</small></span></div>
          <div className="art-label label-web"><span className="art-icon blue">↗</span><span><b>USEFUL WEB</b><small>Little-known gems</small></span></div>
          <div className="art-label label-create"><span className="art-icon lime">✦</span><span><b>MAKE THINGS</b><small>Creative software</small></span></div>
          <div className="art-stamp">TEST<br />THINK<br />SHARE</div>
          <div className="art-bottomline"><span>TOOLS FOR THE CURIOUS</span><span>EST. BY YOU</span></div>
        </div>
      </section>

      <section className="intro-band">
        <div className="page-width intro-inner"><span className="section-index">01 / THE IDEA</span><p>Less hype. More hands-on curiosity. Every discovery starts with a question.</p><Link href="/about">Meet the lab <ArrowUpRight size={15} aria-hidden="true" /></Link></div>
      </section>

      <section className="page-width section-block" id="discover">
        <div className="section-heading">
          <div><p className="eyebrow">FEATURED DISCOVERIES</p><h2>Find something worth exploring.</h2></div>
          <p>Browse the demo collection. Ratings and pricing stay blank until they&apos;re verified.</p>
        </div>
        <div className="review-grid">{featuredReviews.map((review, index) => <ReviewCard review={review} index={index} key={review.id} />)}</div>
      </section>

      <section className="page-width section-block latest-section">
        <div className="section-heading">
          <div><p className="eyebrow">LATEST REVIEWS</p><h2>Follow your curiosity.</h2></div>
          <p>Search by category, purpose, or audience. Ratings and prices stay blank until they&apos;re verified.</p>
        </div>
        <ReviewExplorer reviews={reviewResult.reviews} categories={reviewCategories} />
        {reviewResult.error && <div className="status-panel">{reviewResult.error}</div>}
      </section>

      <section className="discover-band">
        <div className="page-width discover-inner">
          <div><p className="eyebrow">A GOOD PLACE TO START</p><h2>Your next favourite digital tool might be here.</h2><p>Pick a goal. Follow the trail. See where it leads.</p></div>
          <div className="goal-list">
            {["Make an idea visible", "Learn a skill from scratch", "Get unstuck on a project", "Find a calmer way to work"].map((goal, index) => (
              <Link key={goal} href={`/reviews?q=${encodeURIComponent(goal.split(" ").slice(0, 2).join(" "))}`}><span>0{index + 1}</span>{goal}<ArrowUpRight size={16} aria-hidden="true" /></Link>
            ))}
          </div>
        </div>
      </section>

      <section className="page-width section-block tutorial-block">
        <div className="section-heading">
          <div><p className="eyebrow">THE FIELD GUIDE</p><h2>Learn by trying.</h2></div>
          <Link className="text-link" href="/tutorials">All tutorials <ArrowUpRight size={15} aria-hidden="true" /></Link>
        </div>
        <div className="tutorial-grid">
          {tutorialResult.tutorials.slice(0, 3).map((tutorial, index) => (
            <Link className="tutorial-item" href={`/tutorials/${tutorial.slug}`} key={tutorial.slug}>
              <span className={`tutorial-number tutorial-tone-${index + 1}`}>0{index + 1}</span>
              <span className="tutorial-copy"><small>DEMONSTRATION GUIDE</small><strong>{tutorial.title}</strong><span>{tutorial.summary}</span></span>
              <ArrowUpRight className="tutorial-arrow" size={18} aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>

      <section className="newsletter-section page-width">
        <div className="newsletter-mark" aria-hidden="true">D<span>.</span></div>
        <div className="newsletter-copy"><p className="eyebrow">NOTES FROM THE LAB</p><h2>Stay curious. Discover more.</h2><p>New reviews, useful finds, and small sparks of inspiration.</p></div>
        <NewsletterForm configured={Boolean(process.env.RESEND_API_KEY && process.env.RESEND_AUDIENCE_ID)} />
      </section>
      {tutorialResult.error && <div className="page-width status-panel">{tutorialResult.error}</div>}
      <SiteFooter />
    </main>
  );
}
