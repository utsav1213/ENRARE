"use client";

import { useState } from "react";
import { Icon } from "./icons";

export function NewsletterForm() {
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: new FormData(form).get("email") }),
      });
      if (res.ok) form.reset();
      setStatus(res.ok ? { ok: true, message: "Thank you for subscribing." } : { ok: false, message: (await res.json()).error });
    } catch {
      setStatus({ ok: false, message: "Something went wrong. Please try again." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit}>
      <div className="flex items-center border-b border-ink/60 pb-1.5">
        <input required type="email" name="email" autoComplete="email" aria-label="Email address" placeholder="Email address*" className="w-full font-light outline-none placeholder:text-muted" />
        <button type="submit" disabled={busy} aria-label="Subscribe" className="px-2"><Icon name="right" size={18} /></button>
      </div>
      <p role="status" className={`mt-2 min-h-5 text-sm ${status?.ok === false ? "text-red-700" : ""}`}>{status?.message}</p>
    </form>
  );
}
