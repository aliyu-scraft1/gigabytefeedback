"use client";

import { ArrowRight } from "lucide-react";
import { useState, type FormEvent } from "react";

export function NewsletterForm({ configured }: { configured: boolean }) {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "success" | "error" | "loading">("idle");

  async function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setStatus("error");
      setMessage("Enter a valid email address.");
      return;
    }
    if (!configured) {
      setStatus("error");
      setMessage("Newsletter signup is not connected yet. Configure RESEND_API_KEY and RESEND_AUDIENCE_ID to enable it.");
      return;
    }

    setStatus("loading");
    setMessage("");
    try {
      const response = await fetch("/api/newsletter", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: email.trim() }) });
      const result = await response.json() as { message?: string };
      if (!response.ok) throw new Error(result.message || "We could not add you right now.");
      setStatus("success");
      setMessage("You’re on the list. Watch your inbox for discoveries.");
      setEmail("");
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "We could not add you right now.");
    }
  }

  return (
    <form className="newsletter-form" onSubmit={subscribe}>
      <div className="newsletter-fields"><input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Your email address" aria-label="Email address for newsletter" required /><button type="submit" disabled={status === "loading"}>{status === "loading" ? "Joining…" : "Join the list"}<ArrowRight size={14} aria-hidden="true" /></button></div>
      <p className={`form-message${status === "success" ? " success" : status === "error" ? " error" : ""}`} aria-live="polite">{message || (!configured ? "Signup is unavailable until the newsletter service is configured." : "No noise, just things worth a look.")}</p>
    </form>
  );
}
