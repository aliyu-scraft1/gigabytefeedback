import Link from "next/link";
import { Suspense } from "react";
import { io } from "next/cache";

async function CurrentYear() {
  await io();
  return new Date().getFullYear();
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="page-width footer-main">
        <div className="footer-brand">
          <Link className="brand" href="/">
            <span className="brand-mark" aria-hidden="true">D</span>
            <span className="brand-name">THE DIGITAL<small>DISCOVERY LAB</small></span>
          </Link>
          <p>Discover it. Test it. Know it. Independent curiosity for a world full of digital tools.</p>
        </div>
        <nav className="footer-column" aria-label="Explore">
          <strong>Explore</strong>
          <Link href="/reviews">Reviews</Link>
          <Link href="/reviews?category=AI%20tools">AI tools</Link>
          <Link href="/tutorials">Tutorials</Link>
        </nav>
        <nav className="footer-column" aria-label="The lab">
          <strong>The lab</strong>
          <Link href="/about">About</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/admin">Admin</Link>
        </nav>
        <nav className="footer-column" aria-label="Policies">
          <strong>Policies</strong>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/affiliate-disclosure">Affiliate disclosure</Link>
        </nav>
      </div>
      <div className="page-width footer-bottom"><span>© <Suspense fallback="2026"><CurrentYear /></Suspense> The Digital Discovery Lab</span><span>Social links can be added when your profiles are ready.</span></div>
    </footer>
  );
}
