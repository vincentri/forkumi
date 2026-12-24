"use client";

import { useState, type FormEvent, type ReactElement } from "react";

import { whatsappEnquiryUrl } from "../../whatsapp";

type ContactFormProps = {
  locale: "id" | "en";
  whatsappUrl: string;
  formHeading: string;
  nameLabel: string;
  emailLabel: string;
  pkgLabel: string;
  pkgOptions: string[];
  pkgPlaceholder: string;
  messageLabel: string;
  submitLabel: string;
  successMessage: string;
};

export function ContactForm({
  locale,
  whatsappUrl,
  formHeading,
  nameLabel,
  emailLabel,
  pkgLabel,
  pkgOptions,
  pkgPlaceholder,
  messageLabel,
  submitLabel,
  successMessage,
}: ContactFormProps): ReactElement {
  const [sentUrl, setSentUrl] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pkg, setPkg] = useState(pkgPlaceholder);
  const [message, setMessage] = useState("");

  function onSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const plan = pkg === pkgPlaceholder ? undefined : pkg;
    const url = whatsappEnquiryUrl(whatsappUrl, { locale, name, email, pkg: plan, message });

    // WhatsApp is the real channel. The API copy (admin list, email alert) is best-effort,
    // so an API outage never blocks an enquiry.
    const apiBase = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001").replace(/\/$/, "");
    void fetch(`${apiBase}/api/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, pkg: plan, message, locale }),
      keepalive: true,
    }).catch(() => {});

    // Opened synchronously in the submit gesture so popup blockers allow it.
    window.open(url, "_blank", "noopener");
    setSentUrl(url);
  }

  return (
    <form className="form reveal d1" onSubmit={onSubmit}>
      <div style={{ fontWeight: 800, fontSize: "20px", marginBottom: "4px" }}>{formHeading}</div>
      <label>
        {nameLabel}
        <input
          name="cname"
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </label>
      <label>
        {emailLabel}
        <input
          name="cemail"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </label>
      <label>
        {pkgLabel}
        <select name="cpkg" value={pkg} onChange={(e) => setPkg(e.target.value)}>
          <option value={pkgPlaceholder}>{pkgPlaceholder}</option>
          {pkgOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>
      <label>
        {messageLabel}
        <textarea
          name="cmsg"
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </label>
      <button type="submit" className="btn primary">
        {submitLabel} <span className="ar">➔</span>
      </button>
      {sentUrl ? (
        <p role="status" style={{ marginTop: "8px" }}>
          {successMessage}{" "}
          <a href={sentUrl} target="_blank" rel="noopener" style={{ textDecoration: "underline" }}>
            {locale === "id" ? "Buka WhatsApp" : "Open WhatsApp"}
          </a>
        </p>
      ) : null}
    </form>
  );
}
