"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import ConsentBanner from "@/components/ConsentBanner";
import type { Project } from "@/lib/projects-seed";
import { track } from "@/lib/analytics";
import Dive, { type DiveHandle } from "./Dive";
import Frame, { Wordmark } from "./Frame";
import Ui from "./Ui";

/* These three only show after a dive or a click, so they stay out of the first load. */
const Shelf = dynamic(() => import("./Shelf"), { ssr: false });
const Detail = dynamic(() => import("./Detail"), { ssr: false });
const ContactSheet = dynamic(() => import("./ContactSheet"), { ssr: false });

type Mode = "hero" | "shelf";

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

export default function Experience({ projects }: { projects: Project[] }) {
  const [mode, setMode] = useState<Mode>("hero");
  const [transition, setTransition] = useState<null | "in" | "out">(null);
  const [entered, setEntered] = useState(false);
  const [curtain, setCurtain] = useState(false);
  const [diving, setDiving] = useState(false);
  const [active, setActive] = useState(1);
  const [detail, setDetail] = useState<{ index: number; rect: DOMRect | null } | null>(null);
  const [contact, setContact] = useState<{ prefill: string; focus: "wa" | "form" } | null>(null);

  const rootRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const lidRef = useRef<HTMLDivElement>(null);
  const diveRef = useRef<DiveHandle>(null);
  const curtainRef = useRef<HTMLDivElement>(null);
  const transformRef = useRef({ x: 0, y: 0, s: 1 });
  const pausedRef = useRef(false);
  const busy = useRef(false);
  const lastFocus = useRef<HTMLElement | null>(null);

  /* the home page never scrolls */
  useEffect(() => {
    document.documentElement.classList.add("no-scroll");
    return () => document.documentElement.classList.remove("no-scroll");
  }, []);

  /* warm the shelf chunk once the first screen is idle, so the dive never waits */
  useEffect(() => {
    const warm = () => void import("./Shelf");
    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(warm, { timeout: 2500 })
      : window.setTimeout(warm, 1800);
    return () => {
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle as number);
      else window.clearTimeout(idle as number);
    };
  }, []);

  /* entrance */
  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem("mystrey-entrance") === "1";
    } catch {
      seen = false;
    }

    let cancelled = false;
    const run = () => {
      if (cancelled) return;
      setEntered(true);
      try {
        sessionStorage.setItem("mystrey-entrance", "1");
      } catch {
        // ignore
      }
      const root = rootRef.current;
      if (!root) return;
      root.setAttribute("data-in", "1");
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) {
        root.querySelectorAll<HTMLElement>(".pre").forEach((el) => {
          el.style.opacity = "1";
        });
        return;
      }

      const letters = Array.from(root.querySelectorAll<HTMLElement>(".wm span, .wm-mobile span"));
      letters.forEach((letter, index) => {
        letter.animate(
          [
            { opacity: 0, transform: "translateY(70px)", clipPath: "inset(100% 0 0 0)" },
            { opacity: 1, transform: "translateY(0)", clipPath: "inset(0% 0 -20% 0)" },
          ],
          { duration: 900, delay: 220 + index * 60, easing: "cubic-bezier(.3,1.2,.4,1)", fill: "backwards" },
        );
        letter.style.opacity = "1";
      });

      const script = root.querySelector<HTMLElement>(".script");
      if (script) {
        script.style.opacity = "1";
        script.animate(
          [
            { clipPath: "inset(0 100% 0 0)", transform: "rotate(-8deg)" },
            { clipPath: "inset(0 0 0 0)", transform: "rotate(-8deg)" },
          ],
          { duration: 900, delay: 1050, easing: "ease-out", fill: "backwards" },
        );
      }

      const lanyard = root.querySelector<HTMLElement>(".lanyard");
      if (lanyard) {
        lanyard.style.opacity = "1";
        lanyard.animate(
          [
            { transform: "translateY(-120%) rotate(8deg)" },
            { transform: "translateY(6%) rotate(-1deg)", offset: 0.75 },
            { transform: "translateY(0) rotate(0deg)" },
          ],
          { duration: 1500, delay: 700, easing: "cubic-bezier(.3,1.2,.4,1)", fill: "backwards" },
        );
      }

      const scratch = root.querySelector<HTMLElement>(".scratch");
      if (scratch) scratch.style.opacity = "1";

      root.querySelectorAll<HTMLElement>(".plate, .cutout").forEach((layer) => {
        layer.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 900,
          delay: 150,
          easing: "ease",
          fill: "backwards",
        });
      });

      window.setTimeout(() => {
        setCurtain(false);
      }, seen ? 0 : 160);
    };

    const failsafe = window.setTimeout(run, 4000);
    const fonts = document.fonts?.ready ?? Promise.resolve();
    const plate = new Promise<void>((resolve) => {
      const img = new window.Image();
      img.onload = () => resolve();
      img.onerror = () => resolve();
      img.src = "/hero/plate.png";
      if (img.complete) resolve();
    });

    Promise.race([Promise.all([fonts, plate]), wait(2500)]).then(() => {
      if (cancelled) return;
      window.clearTimeout(failsafe);
      if (!seen) setCurtain(true);
      run();
    });

    return () => {
      cancelled = true;
      window.clearTimeout(failsafe);
    };
  }, []);

  useEffect(() => {
    if (!curtain) return;
    const el = curtainRef.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setCurtain(false);
      return;
    }
    el.animate([{ transform: "translateY(0)" }, { transform: "translateY(-100%)" }], {
      duration: 700,
      easing: "cubic-bezier(.76,0,.18,1)",
      fill: "forwards",
    });
  }, [curtain]);

  const enterShelf = useCallback(
    async (origin: string) => {
      if (busy.current || mode === "shelf") return;
      busy.current = true;
      track("dive_start", { source: origin });
      setTransition("in");
      setDiving(true);
      pausedRef.current = true;
      rootRef.current?.setAttribute("data-diving", "1");
      try {
        await diveRef.current?.enter(() => setMode("shelf"));
      } finally {
        setDiving(false);
        setTransition(null);
        rootRef.current?.removeAttribute("data-diving");
        pausedRef.current = false;
        window.setTimeout(() => {
          busy.current = false;
        }, 250);
      }
    },
    [mode],
  );

  const exitShelf = useCallback(
    async (origin: string) => {
      if (busy.current || mode !== "shelf") return;
      busy.current = true;
      setDetail(null);
      setContact(null);
      setTransition("out");
      setDiving(true);
      rootRef.current?.setAttribute("data-diving", "1");
      try {
        await diveRef.current?.exit(() => setMode("hero"));
      } finally {
        setTransition(null);
        setDiving(false);
        rootRef.current?.removeAttribute("data-diving");
        pausedRef.current = false;
        window.setTimeout(() => {
          busy.current = false;
        }, 900);
        if (origin === "logo" || origin === "studio") lastFocus.current = null;
      }
    },
    [mode],
  );

  /* hero inputs: wheel, swipe, keys */
  useEffect(() => {
    if (mode !== "hero") return;
    let lock = 0;
    let touchStart: { x: number; y: number } | null = null;

    const onWheel = (event: WheelEvent) => {
      if (contact || detail) return;
      if (event.deltaY >= 18) {
        event.preventDefault();
        const now = Date.now();
        if (now - lock < 900) return;
        lock = now;
        void enterShelf("wheel");
      }
    };
    const onTouchStart = (event: TouchEvent) => {
      const t = event.touches[0];
      touchStart = { x: t.clientX, y: t.clientY };
    };
    const onTouchEnd = (event: TouchEvent) => {
      if (!touchStart) return;
      const t = event.changedTouches[0];
      const dy = touchStart.y - t.clientY;
      const dx = Math.abs(touchStart.x - t.clientX);
      if (dy > 40 && dx < 80) void enterShelf("swipe");
      touchStart = null;
    };
    const onKey = (event: KeyboardEvent) => {
      if (contact || detail) return;
      if (["ArrowDown", "PageDown", "Space", " "].includes(event.key)) {
        if ((event.target as HTMLElement)?.closest("input, textarea, select, button, a, summary")) return;
        event.preventDefault();
        void enterShelf("key");
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKey);
    };
  }, [mode, enterShelf, contact, detail]);

  const openDetail = useCallback(
    (index: number, rect: DOMRect) => {
      if (busy.current) return;
      lastFocus.current = document.activeElement as HTMLElement;
      setDetail({ index, rect });
      track("book_open", { slug: projects[index]?.slug ?? "" });
    },
    [projects],
  );

  const closeDetail = useCallback(() => {
    const sheet = document.querySelector<HTMLElement>(".sheet");
    const origin = detail?.rect;
    const finish = () => {
      setDetail(null);
      lastFocus.current?.focus?.();
    };
    if (!sheet || !origin || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
      return;
    }
    const top = Math.max(0, origin.top);
    const right = Math.max(0, window.innerWidth - origin.right);
    const bottom = Math.max(0, window.innerHeight - origin.bottom);
    const left = Math.max(0, origin.left);
    sheet
      .animate(
        [
          { clipPath: "inset(0px 0px 0px 0px round 0px)" },
          { clipPath: `inset(${top}px ${right}px ${bottom}px ${left}px round 3px)` },
        ],
        { duration: 850, easing: "cubic-bezier(.76,0,.18,1)", fill: "forwards" },
      )
      .finished.then(finish, finish);
  }, [detail]);

  const openContact = useCallback((focus: "wa" | "form", prefill = "") => {
    lastFocus.current = document.activeElement as HTMLElement;
    setContact({ prefill, focus });
  }, []);

  const closeContact = useCallback(() => {
    setContact(null);
    lastFocus.current?.focus?.();
  }, []);

  const activeProject = projects[Math.min(active, projects.length - 1)];

  return (
    <div
      className="experience"
      ref={rootRef}
      data-mode={mode}
      data-diving={diving ? "1" : "0"}
    >
      <Frame
        transformRef={transformRef}
        pausedRef={pausedRef}
        frameRef={frameRef}
        lidRef={lidRef}
      />

      <Wordmark mobile />

      {mode === "shelf" ? (
        <Shelf
          projects={projects}
          visible={mode === "shelf"}
          onActiveChange={setActive}
          onOpen={openDetail}
          onStepPastStart={() => void exitShelf("start")}
        />
      ) : null}

      <Ui
        mode={mode}
        diving={diving}
        entered={entered}
        themeDisabled={diving}
        onStudio={() => void exitShelf("studio")}
        onPortfolio={() => void enterShelf("tag")}
        onContacts={() => openContact("wa")}
        onDiscuss={() => openContact("form")}
      />

      <Dive ref={diveRef} transformRef={transformRef} frameRef={frameRef} />

      {detail ? (
        <Detail
          project={projects[detail.index]}
          origin={detail.rect}
          onClose={closeDetail}
          onDiscuss={(project) => {
            const index = projects.findIndex((item) => item.slug === project.slug);
            setDetail(null);
            openContact("form", `Hi Mystrey, I would like a project like ${project.name}.`);
            setActive(index >= 0 ? index : active);
          }}
        />
      ) : null}

      {contact ? (
        <ContactSheet prefill={contact.prefill} focus={contact.focus} onClose={closeContact} />
      ) : null}

      {curtain ? (
        <div className="curtain pre" ref={curtainRef} style={{ opacity: 1 }}>
          Mystrey
        </div>
      ) : null}

      <ConsentBanner ready={entered} />

      <span className="sr-only" aria-live="polite">
        {mode === "shelf" ? `Shelf open. ${activeProject.name}. ${activeProject.status}.` : ""}
      </span>
    </div>
  );
}
