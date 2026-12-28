"use client";

import { Send } from "lucide-react";
import { useState, type FormEvent } from "react";

export function ContactForm({ configured }: { configured: boolean }) {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());
    if (!configured) {
      setStatus("error");
      setMessage("This form is not connected yet. Configure the email-service environment variables shown above.");
      return;
    }
    setStatus("loading");
    setMessage("");
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) });
      const result = await response.json() as { message?: string };
      if (!response.ok) throw new Error(result.message || "Message could not be sent.");
      setStatus("success");
      setMessage("Your message was sent. Thank you for getting in touch.");
      form.reset();
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Message could not be sent.");
    }
  }

  return (
    <form className="form-panel form-grid" onSubmit={submit}>
      <div className="form-field"><label htmlFor="contact-name">Name</label><input id="contact-name" name="name" autoComplete="name" minLength={2} maxLength={100} required /></div>
      <div className="form-field"><label htmlFor="contact-email">Email address</label><input id="contact-email" name="email" type="email" autoComplete="email" maxLength={254} required /></div>
      <div className="form-field full"><label htmlFor="contact-subject">Subject</label><input id="contact-subject" name="subject" minLength={3} maxLength={160} required /></div>
      <div className="form-field full"><label htmlFor="contact-kind">What is this about?</label><select id="contact-kind" name="kind" defaultValue="message"><option value="message">General message</option><option value="product-suggestion">Suggest a product for review</option><option value="correction">Correction or feedback</option><option value="partnership">Business or partnership enquiry</option></select></div>
      <div className="form-field full"><label htmlFor="contact-message">Message</label><textarea id="contact-message" name="message" minLength={10} maxLength={5000} required /></div>
      <div className="form-field" aria-hidden="true" style={{ position: "absolute", left: "-10000px" }}><label htmlFor="contact-website">Website</label><input id="contact-website" name="website" tabIndex={-1} autoComplete="off" /></div>
      <div className="form-field full"><button className="button button-primary" type="submit" disabled={status === "loading"}>{status === "loading" ? "Sending…" : "Send message"}<Send size={14} aria-hidden="true" /></button><p className={`form-message${status === "success" ? " success" : status === "error" ? " error" : ""}`} aria-live="polite">{message || "Your message is only sent when email delivery is configured."}</p></div>
    </form>
  );
}
