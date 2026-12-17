"use client";

import { useRef, useState, type FormEvent } from "react";
import { brand } from "@/data/brand";

export function Contact() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (status === "sending") return;
    setStatus("sending");
    try {
      const response = await fetch("https://formsubmit.co/ajax/194092194eb2c42f0d5890e937937cb4", {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(form),
      });
      const result = await response.json();
      if (!response.ok || String(result.success) !== "true") {
        setStatus("error");
        return;
      }
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  return (
    <>
      <button className="primary" onClick={() => dialog.current?.showModal()}>
        Get in touch
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 12h16m-7-7 7 7-7 7" />
        </svg>
      </button>
      <dialog
        className="contact"
        ref={dialog}
        aria-labelledby="contact-title"
        onClose={() => {
          if (status === "sent") setStatus("idle");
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
          <h2 id="contact-title">{status === "sent" ? "Message sent" : "Get in touch"}</h2>
          {status === "sent" ? (
            <p role="status">Thanks for reaching out. I’ll get back to you soon.</p>
          ) : (
            <>
              <a href={`mailto:${brand.email}`}>{brand.email}</a>
              <form onSubmit={handleSubmit}>
                <input type="hidden" name="_subject" value="New contact from franleplant.com" />
                <input type="hidden" name="_template" value="table" />
                <input type="text" name="_honey" hidden tabIndex={-1} autoComplete="off" />
                <label>
                  Name
                  <input name="name" autoComplete="name" required />
                </label>
                <label>
                  Email
                  <input type="email" name="email" autoComplete="email" required />
                </label>
                <label>
                  Message
                  <textarea name="message" rows={4} required />
                </label>
                {status === "error" && (
                  <p role="alert">
                    I couldn’t receive your message. Try again or use the email link above.
                  </p>
                )}
                <button className="primary" disabled={status === "sending"}>
                  {status === "sending" ? "Sending…" : "Send message"}
                </button>
              </form>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
