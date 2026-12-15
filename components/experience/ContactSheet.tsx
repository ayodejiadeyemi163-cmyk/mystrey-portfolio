"use client";

import { ArrowUpRight, Check, MessageCircle, Phone, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { track } from "@/lib/analytics";
import { WHATSAPP_URL } from "./Scribble";

const FAQ = [
  {
    q: "How long does a site take?",
    a: "It depends on the size and how fast content arrives. I give you a clear plan after the brief.",
  },
  {
    q: "Can I update it myself?",
    a: "Yes. Where it makes sense I build an owner admin panel and show you how to use it.",
  },
  {
    q: "Do you build online stores and payments?",
    a: "Yes, including product uploads and Opay payments.",
  },
  {
    q: "Do you handle my domain and hosting?",
    a: "Yes. I can help you set both up and explain what you own.",
  },
  {
    q: "Can you redesign my existing site?",
    a: "Yes. Love Cottage was a full revamp of an existing site.",
  },
];

function Accordion({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  const body = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = body.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const height = el.scrollHeight;
    if (reduced) {
      el.style.height = open ? `${height}px` : "0px";
      el.style.opacity = open ? "1" : "0";
      return;
    }
    el.animate([{ height: `${el.offsetHeight}px` }, { height: open ? `${height}px` : "0px" }], {
      duration: 420,
      easing: "cubic-bezier(.3,1.4,.5,1)",
      fill: "forwards",
    });
    el.style.height = open ? `${height}px` : "0px";
  }, [open]);

  return (
    <details open={open}>
      <summary
        onClick={(event) => {
          event.preventDefault();
          setOpen((value) => !value);
        }}
        aria-expanded={open}
      >
        {q}
        <span aria-hidden="true" style={{ color: "var(--muted)" }}>
          {open ? "-" : "+"}
        </span>
      </summary>
      <div ref={body} style={{ height: 0, overflow: "hidden" }}>
        <p>{a}</p>
      </div>
    </details>
  );
}

export default function ContactSheet({
  prefill,
  focus,
  onClose,
}: {
  prefill: string;
  focus: "wa" | "form";
  onClose: () => void;
}) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const waRef = useRef<HTMLAnchorElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const openedAt = useRef(Date.now());
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [message, setMessage] = useState(prefill);
  const [consent, setConsent] = useState(false);
  const [company, setCompany] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [liveMessage, setLiveMessage] = useState("");

  useEffect(() => {
    if (prefill) setMessage(prefill);
  }, [prefill]);

  useEffect(() => {
    if (focus === "form") nameRef.current?.focus();
    else waRef.current?.focus();
  }, [focus]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;
      const sheet = sheetRef.current;
      if (!sheet) return;
      const focusable = Array.from(
        sheet.querySelectorAll<HTMLElement>('a[href], button, input, textarea, summary, [tabindex]:not([tabindex="-1"])'),
      ).filter((el) => !el.hasAttribute("disabled") && el.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  /* magnetic WhatsApp button */
  useEffect(() => {
    const el = waRef.current;
    if (!el) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const onMove = (event: PointerEvent) => {
      const box = el.getBoundingClientRect();
      const dx = event.clientX - (box.left + box.width / 2);
      const dy = event.clientY - (box.top + box.height / 2);
      const distance = Math.hypot(dx, dy);
      if (distance < Math.max(box.width, box.height) / 2 + 40) {
        el.style.transform = `translate(${dx * 0.16}px,${dy * 0.22}px)`;
      } else {
        el.style.transform = "";
      }
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  const burst = useCallback(() => {
    const host = sheetRef.current;
    if (!host) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = host.getBoundingClientRect();
    for (let i = 0; i < 22; i++) {
      const dot = document.createElement("span");
      dot.className = "confetti";
      dot.style.left = `${box.width / 2}px`;
      dot.style.top = `${box.height * 0.3}px`;
      host.appendChild(dot);
      dot.animate(
        [
          { transform: "translate(0,0) scale(1)", opacity: 1 },
          {
            transform: `translate(${(Math.random() - 0.5) * 260}px,${Math.random() * 180 + 40}px) scale(.4) rotate(${
              Math.random() * 240
            }deg)`,
            opacity: 0,
          },
        ],
        { duration: 900 + Math.random() * 500, easing: "cubic-bezier(.2,.6,.3,1)" },
      ).onfinish = () => dot.remove();
    }
  }, []);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (state === "sending") return;
    setErrors({});
    setState("sending");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          contact,
          message,
          consent,
          company,
          elapsed: Date.now() - openedAt.current,
        }),
      });
      const data = (await response.json()) as { ok?: boolean; errors?: Record<string, string>; message?: string };
      if (!response.ok || !data.ok) {
        setErrors(data.errors ?? {});
        setState("error");
        setLiveMessage(data.message ?? "That did not go through. Try again, or send a WhatsApp message.");
        return;
      }
      setState("sent");
      setLiveMessage("Got it. I reply within a day.");
      track("contact_submit");
      burst();
    } catch {
      setState("error");
      setLiveMessage("That did not go through. Check your connection and try again.");
    }
  };

  return (
    <div className="contact-sheet" ref={sheetRef} role="dialog" aria-modal="true" aria-labelledby="contact-title">
      <button
        type="button"
        className="btn btn-ghost"
        onClick={onClose}
        style={{ position: "absolute", top: 16, right: 16, height: 40 }}
      >
        <X size={16} aria-hidden="true" /> Close
      </button>
      <div className="contact-inner">
        <div>
          <h2 id="contact-title" style={{ margin: "0 0 6px", fontSize: "clamp(30px,4vw,46px)", letterSpacing: "-.03em", lineHeight: 1 }}>
            Let us talk.
          </h2>
          <p style={{ margin: "0 0 20px", color: "var(--muted)" }}>
            Tell me about the business and what the site must do.
          </p>

          <a
            ref={waRef}
            className="wa-button"
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track("whatsapp_click", { source: "contact_sheet" })}
          >
            <MessageCircle size={26} aria-hidden="true" />
            Message me on WhatsApp
            <ArrowUpRight size={20} aria-hidden="true" />
            <span className="wa-ring" aria-hidden="true" />
          </a>

          <div style={{ display: "grid", gap: 8, margin: "18px 0 6px", fontSize: 15 }}>
            <a href="tel:+2348081635986" style={{ display: "inline-flex", alignItems: "center", gap: 8, color: "var(--blue)" }}>
              <Phone size={16} aria-hidden="true" /> +234 808 163 5986
            </a>
            <a href="mailto:devsbymystrey@gmail.com" style={{ color: "var(--blue)" }}>
              devsbymystrey@gmail.com
            </a>
            <span style={{ color: "var(--muted)", fontSize: 14 }}>I reply within a day.</span>
          </div>

          <div className="faq" style={{ marginTop: 26 }}>
            {FAQ.map((item) => (
              <Accordion key={item.q} q={item.q} a={item.a} />
            ))}
          </div>
        </div>

        <div className="contact-form-col">
          {state === "sent" ? (
            <div className="admin-card" style={{ padding: 26 }}>
              <span className="status-badge">
                <i aria-hidden="true" /> Sent
              </span>
              <h3 style={{ fontSize: 26, margin: "12px 0 6px" }}>
                <Check size={22} aria-hidden="true" style={{ display: "inline", verticalAlign: "-3px" }} /> Got it. I reply within a
                day.
              </h3>
              <p style={{ color: "var(--muted)", margin: 0 }}>Your message is saved. I read every one.</p>
            </div>
          ) : (
            <form onSubmit={submit} noValidate>
              <label className="field">
                <span>Name</span>
                <input
                  ref={nameRef}
                  name="name"
                  value={name}
                  maxLength={60}
                  onChange={(event) => setName(event.target.value)}
                  required
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? "err-name" : undefined}
                  autoComplete="name"
                />
                {errors.name ? (
                  <span className="field-error" id="err-name">
                    {errors.name}
                  </span>
                ) : null}
              </label>

              <label className="field">
                <span>How to reach you (email or phone)</span>
                <input
                  name="contact"
                  value={contact}
                  maxLength={80}
                  onChange={(event) => setContact(event.target.value)}
                  required
                  aria-invalid={Boolean(errors.contact)}
                  aria-describedby={errors.contact ? "err-contact" : undefined}
                  autoComplete="email"
                />
                {errors.contact ? (
                  <span className="field-error" id="err-contact">
                    {errors.contact}
                  </span>
                ) : null}
              </label>

              <label className="field">
                <span>Message</span>
                <textarea
                  name="message"
                  value={message}
                  maxLength={1000}
                  onChange={(event) => setMessage(event.target.value)}
                  required
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? "err-message counter" : "counter"}
                />
                <span id="counter" style={{ display: "block", marginTop: 4, fontSize: 12, color: "var(--muted)" }}>
                  {message.length} / 1000
                </span>
                {errors.message ? (
                  <span className="field-error" id="err-message">
                    {errors.message}
                  </span>
                ) : null}
              </label>

              <label style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: 13, color: "var(--muted)", margin: "14px 0" }}>
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(event) => setConsent(event.target.checked)}
                  required
                  style={{ marginTop: 3 }}
                  aria-invalid={Boolean(errors.consent)}
                />
                <span>
                  I agree that you store this message to reply to me. See the{" "}
                  <a href="/privacy" style={{ color: "var(--blue)" }}>
                    Privacy page
                  </a>
                  .
                </span>
              </label>
              {errors.consent ? <span className="field-error">{errors.consent}</span> : null}

              <input
                type="text"
                name="company"
                value={company}
                onChange={(event) => setCompany(event.target.value)}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }}
              />

              <button
                type="submit"
                className="btn btn-primary btn-slide"
                style={{ width: "100%", marginTop: 8 }}
                disabled={state === "sending"}
              >
                <span className="label">{state === "sending" ? "Sending" : "Send message"}</span>
                <span className="label-dup" aria-hidden="true">
                  {state === "sending" ? "Sending" : "Send message"}
                </span>
              </button>

              <p aria-live="polite" style={{ minHeight: 20, fontSize: 13, color: state === "error" ? "#b3261e" : "var(--muted)" }}>
                {state === "error" ? liveMessage : ""}
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
