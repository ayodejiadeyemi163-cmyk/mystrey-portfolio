"use client";

import { ArrowDown } from "lucide-react";
import { useEffect, useRef } from "react";
import ThemeToggle from "@/components/ThemeToggle";
import { WHATSAPP_URL } from "./Scribble";

const H1 = "Websites for Nigerian businesses that look international.";

export default function Ui({
  mode,
  diving,
  entered,
  themeDisabled,
  onStudio,
  onPortfolio,
  onContacts,
  onDiscuss,
}: {
  mode: "hero" | "shelf";
  diving: boolean;
  entered: boolean;
  themeDisabled: boolean;
  onStudio: () => void;
  onPortfolio: () => void;
  onContacts: () => void;
  onDiscuss: () => void;
}) {
  const uiRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const cursorLabel = useRef<HTMLSpanElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);

  /* entrance: nav tags + H1 letters + hint */
  useEffect(() => {
    if (!entered) return;
    const root = uiRef.current;
    if (!root) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tags = Array.from(root.querySelectorAll<HTMLElement>(".nav-tag, .theme-toggle"));
    const letters = Array.from(root.querySelectorAll<HTMLElement>(".h1 .letter"));
    const hint = root.querySelector<HTMLElement>(".scroll-hint");

    if (reduced) {
      [...tags, ...letters].forEach((el) => {
        el.style.opacity = "1";
      });
      if (hint) hint.style.opacity = "1";
      return;
    }

    tags.forEach((tag, index) => {
      tag.style.opacity = "0";
      tag.animate(
        [
          { opacity: 0, transform: "translateY(-40px) rotate(-4deg)" },
          { opacity: 1, transform: "translateY(0) rotate(0deg)" },
        ],
        { duration: 700, delay: 120 + index * 80, easing: "cubic-bezier(.3,1.5,.5,1)", fill: "both" },
      );
    });

    letters.forEach((letter, index) => {
      letter.animate(
        [
          { opacity: 0, transform: "translateY(16px) rotate(3deg)" },
          { opacity: 1, transform: "translateY(0) rotate(0deg)" },
        ],
        { duration: 620, delay: 900 + index * 18, easing: "cubic-bezier(.3,1.5,.5,1)", fill: "backwards" },
      );
    });

    if (hint) {
      hint.style.opacity = "0";
      hint.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 700,
        delay: 1800,
        easing: "ease",
        fill: "forwards",
      });
    }
  }, [entered]);

  /* custom cursor, spotlight and magnetic pull */
  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;

    const pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2, cx: 0, cy: 0, sx: 0, sy: 0 };
    let grown = false;
    let colour: string | null = null;

    const move = (event: PointerEvent) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.sx = event.clientX;
      pointer.sy = event.clientY;
      const target = (event.target as Element | null)?.closest<HTMLElement>("[data-cursor]");
      const label = target?.dataset.cursor ?? "";
      if (label && cursorLabel.current) cursorLabel.current.textContent = label;
      const nextGrown = Boolean(target) || Boolean((event.target as Element | null)?.closest("a,button,summary,input,textarea,select"));
      if (nextGrown !== grown) {
        grown = nextGrown;
        cursorRef.current?.classList.toggle("grow", grown);
      }
      const nextColour = getComputedStyle(document.documentElement).getPropertyValue("--blue").trim();
      colour = nextColour;
      if (cursorRef.current && colour) cursorRef.current.style.borderColor = "";
    };
    window.addEventListener("pointermove", move, { passive: true });

    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(60, now - last);
      last = now;
      if (document.hidden) return;
      const k = 1 - Math.exp((-16 * dt) / 1000);
      pointer.cx += (pointer.x - pointer.cx) * k;
      pointer.cy += (pointer.y - pointer.cy) * k;
      const sk = 1 - Math.exp((-7 * dt) / 1000);
      pointer.sx += (pointer.x - pointer.sx) * sk;
      pointer.sy += (pointer.y - pointer.sy) * sk;
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${pointer.cx}px,${pointer.cy}px,0)`;
      }
      if (spotlightRef.current) {
        spotlightRef.current.style.transform = `translate3d(${pointer.sx}px,${pointer.sy}px,0)`;
      }
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
    };
  }, []);

  /* magnetic nav tags */
  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;

    const tags = Array.from(document.querySelectorAll<HTMLElement>(".magnetic"));
    let raf = 0;
    const state = tags.map(() => ({ x: 0, y: 0, tx: 0, ty: 0 }));

    const onMove = (event: PointerEvent) => {
      tags.forEach((tag, index) => {
        const box = tag.getBoundingClientRect();
        const cx = box.left + box.width / 2;
        const cy = box.top + box.height / 2;
        const dx = event.clientX - cx;
        const dy = event.clientY - cy;
        const distance = Math.hypot(dx, dy);
        const reach = Math.max(box.width, 90) / 2 + 60;
        if (distance < reach) {
          const pull = 1 - distance / reach;
          state[index].tx = dx * pull * 0.28;
          state[index].ty = dy * pull * 0.34;
        } else {
          state[index].tx = 0;
          state[index].ty = 0;
        }
      });
    };

    const loop = () => {
      raf = requestAnimationFrame(loop);
      tags.forEach((tag, index) => {
        const s = state[index];
        s.x += (s.tx - s.x) * 0.18;
        s.y += (s.ty - s.y) * 0.18;
        tag.style.translate = `${s.x.toFixed(2)}px ${s.y.toFixed(2)}px`;
      });
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      tags.forEach((tag) => {
        tag.style.translate = "";
      });
    };
  }, [mode]);

  const words = H1.split(" ");

  return (
    <div className="ui" ref={uiRef}>
      <div className="spotlight" ref={spotlightRef} aria-hidden="true" />

      <nav aria-label="Primary">
        <button type="button" className="nav-tag magnetic tag-t1" onClick={onStudio}>
          my studio
        </button>
        <button type="button" className="nav-tag magnetic tag-t2" onClick={onPortfolio}>
          portfolio
        </button>
        <button type="button" className="nav-tag magnetic tag-t3" onClick={onContacts}>
          contacts
        </button>
        <button type="button" className="nav-tag magnetic tag-t4" data-cursor="Talk" onClick={onDiscuss}>
          discuss a project
        </button>
      </nav>

      <div className="magnetic" style={{ position: "fixed", right: 0, top: 0, width: 0, height: 0 }}>
        <ThemeToggle disabled={themeDisabled} />
      </div>

      <button
        type="button"
        className="centre-logo"
        onClick={onStudio}
        tabIndex={mode === "shelf" ? 0 : -1}
        aria-hidden={mode !== "shelf"}
      >
        MYSTREY
      </button>

      <h1 className="h1">
        <span className="sr-only">{H1}</span>
        {words.map((word, wi) => (
          <span key={`${word}-${wi}`} aria-hidden="true">
            <span className="word">
              {word.split("").map((letter, li) => (
                <span className="letter" key={`${letter}-${li}`}>
                  {letter}
                </span>
              ))}
            </span>
            {wi < words.length - 1 ? " " : null}
          </span>
        ))}
      </h1>

      {mode === "hero" && !diving ? (
        <div className="scroll-hint" aria-hidden="true">
          <span>scroll into the work</span>
          <span className="line">
            <span className="bead" />
          </span>
        </div>
      ) : null}

      {mode === "hero" && !diving ? (
        <div className="footer-line">
          <a href="/privacy">Privacy</a>
          <a href="/terms">Terms</a>
          <a href="/cookies">Cookies</a>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("mystrey:cookie-settings"))}
          >
            Cookie settings
          </button>
        </div>
      ) : null}

      <div className="cursor" ref={cursorRef} aria-hidden="true">
        <span ref={cursorLabel} />
      </div>

      <a className="mobile-wa" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
        Message me on WhatsApp
        <ArrowDown size={16} aria-hidden="true" style={{ rotate: "-135deg" }} />
      </a>
    </div>
  );
}
