"use client";

import Link from "next/link";
import { Menu, Search, X } from "lucide-react";
import { useState } from "react";

const links = [
  ["Home", "/"],
  ["AI Tools", "/reviews?category=AI%20tools"],
  ["Websites", "/reviews?category=Website%20builders"],
  ["Apps", "/reviews?category=Creative%20applications"],
  ["Reviews", "/reviews"],
  ["Tutorials", "/tutorials"],
  ["About", "/about"],
  ["Contact", "/contact"],
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header">
      <div className="page-width header-inner">
        <Link className="brand" href="/" aria-label="The Digital Discovery Lab home" onClick={() => setOpen(false)}>
          <span className="brand-mark" aria-hidden="true">D</span>
          <span className="brand-name">THE DIGITAL<small>DISCOVERY LAB</small></span>
        </Link>
        <nav id="primary-navigation" className={`main-nav${open ? " is-open" : ""}`} aria-label="Main navigation">
          {links.map(([label, href]) => <Link href={href} key={label} onClick={() => setOpen(false)}>{label}</Link>)}
        </nav>
        <div className="nav-actions">
          <Link className="search-link" href="/reviews#review-results" aria-label="Search reviews"><Search size={15} aria-hidden="true" /><span>Search</span></Link>
          <button className="menu-button" type="button" aria-label={open ? "Close navigation menu" : "Open navigation menu"} aria-expanded={open} aria-controls="primary-navigation" onClick={() => setOpen(!open)}>
            {open ? <X size={19} aria-hidden="true" /> : <Menu size={19} aria-hidden="true" />}
          </button>
        </div>
      </div>
    </header>
  );
}
