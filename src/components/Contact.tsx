"use client";

import Script from "next/script";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { brand } from "@/data/brand";

declare global {
  interface Window {
    turnstile?: {
      render(
        container: HTMLElement,
        options: {
          sitekey: string;
          action: string;
          size: "flexible" | "compact";
          appearance: "interaction-only";
          theme: "dark" | "light";
          callback(token: string): void;
          "error-callback"(): void;
          "expired-callback"(): void;
        },
      ): string;
      remove(id: string): void;
    };
  }
}

const verificationError = "Verification failed. Please try again or email me directly.";

function EmailLink() {
  const [copied, setCopied] = useState(false);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(brand.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.location.href = `mailto:${brand.email}`;
    }
  }

  return (
    <div className="contact-address">
      <a href={`mailto:${brand.email}`}>{brand.email}</a>
      <button
        type="button"
        onClick={copyEmail}
        aria-label="Copy email address"
        title="Copy email address"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          {copied ? (
            <path d="M4 12l5 5L20 6" />
          ) : (
            <>
              <rect x="8" y="8" width="13" height="13" rx="2.5" />
              <path d="M15 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h1" />
            </>
          )}
        </svg>
      </button>
      <span role="status">{copied && "Copied"}</span>
    </div>
  );
}

export function Contact({ label = "Get in touch", prompt }: { label?: string; prompt?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const challenge = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [token, setToken] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");
  const sent = status === "sent";

  // Load Turnstile only for people who open the form. A token can be used once.
  useEffect(() => {
    if (!open || sent || !ready || !challenge.current || !window.turnstile) return;
    const widget = window.turnstile.render(challenge.current, {
      sitekey:
        process.env.NODE_ENV === "development"
          ? "1x00000000000000000000AA"
          : "0x4AAAAAAG0dKTiTSAsMT4zs",
      action: "contact",
      size: challenge.current.clientWidth < 300 ? "compact" : "flexible",
      appearance: "interaction-only",
      theme: dialog.current?.closest('[data-theme="light"]') ? "light" : "dark",
      callback: (value) => {
        setToken(value);
        setError((current) => (current === verificationError ? "" : current));
      },
      "expired-callback": () => setToken(""),
      "error-callback": () => {
        setToken("");
        setError(verificationError);
      },
    });
    return () => window.turnstile?.remove(widget);
  }, [open, ready, sent, attempt]);

  useEffect(() => {
    if (!open || token || sent || error) return;
    const timer = setTimeout(() => setError(verificationError), 25000);
    return () => clearTimeout(timer);
  }, [open, token, sent, error]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token || status !== "idle") return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    setStatus("sending");
    setError("");
    try {
      const response = await fetch("https://contact.franleplant.com/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fields.get("name"),
          email: fields.get("email"),
          message: fields.get("message"),
          token,
        }),
        signal: AbortSignal.timeout(20000),
      });
      if (response.status === 204) {
        form.reset();
        setStatus("sent");
        return;
      }
      if (response.status === 429) {
        setError("Too many attempts. Wait a minute before trying again.");
      } else if (response.status === 400) {
        setError("Check your name, email address, and message.");
      } else {
        setError("Couldn’t send your message. Please retry or email me directly.");
      }
    } catch {
      setError("Delivery couldn’t be confirmed. You can also email me directly.");
    }
    setStatus("idle");
    setToken("");
    setAttempt((n) => n + 1);
  }

  return (
    <>
      <a
        className="primary"
        href="/brand-facts#contact"
        aria-haspopup="dialog"
        aria-controls="contact-dialog"
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !dialog.current?.showModal) return;
          event.preventDefault();
          dialog.current.showModal();
          setOpen(true);
        }}
      >
        {label}
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 12h16m-7-7 7 7-7 7" />
        </svg>
      </a>
      <dialog
        id="contact-dialog"
        className="contact"
        ref={dialog}
        aria-labelledby="contact-title"
        onClose={() => {
          setOpen(false);
          setToken("");
          setError("");
          if (sent) setStatus("idle");
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <div>
          <button
            className="close"
            aria-label="Close contact form"
            onClick={() => dialog.current?.close()}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m5 5 14 14M5 19 19 5" />
            </svg>
          </button>
          <h2 id="contact-title">{sent ? "Message sent" : "Get in touch"}</h2>
          {sent ? (
            <p role="status">Thanks for reaching out. I’ll get back to you soon.</p>
          ) : (
            <>
              <EmailLink />
              <form aria-labelledby="contact-title" onSubmit={handleSubmit}>
                <label>
                  Name
                  <input name="name" autoComplete="name" maxLength={100} required />
                </label>
                <label>
                  Your email
                  <input type="email" name="email" autoComplete="email" maxLength={254} required />
                </label>
                <label>
                  Message
                  <textarea name="message" rows={4} placeholder={prompt} maxLength={5000} required />
                </label>
                <div className="contact-challenge" ref={challenge} />
                {error && <p role="alert">{error}</p>}
                <button className="primary" disabled={!token || status === "sending"}>
                  {status === "sending" ? "Sending…" : !token && !error ? "Verifying…" : "Send message"}
                </button>
              </form>
            </>
          )}
        </div>
      </dialog>
      {open && (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
          onReady={() => setReady(true)}
          onError={() => setError("Verification couldn’t load. Please email me directly.")}
        />
      )}
    </>
  );
}
