"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import ConsentBanner from "@/components/ConsentBanner";
import type { Project } from "@/lib/projects-seed";
import { track } from "@/lib/analytics";
import Dive, { type DiveHandle } from "./Dive";
import Frame, { Wordmark } from "./Frame";
import ShelfBoundary from "./ShelfBoundary";
import Ui from "./Ui";

/* These stay out of the first load. The List view is also the shelf fallback. */
const Shelf = dynamic(() => import("./Shelf"), { ssr: false });
const Detail = dynamic(() => import("./Detail"), { ssr: false });
const ContactSheet = dynamic(() => import("./ContactSheet"), { ssr: false });
const ListView = dynamic(() => import("./ListView"), { ssr: false });
const ShelfFallback = dynamic(
  () => import("./ListView").then((mod) => ({ default: mod.ShelfFallback })),
  { ssr: false },
);

type Mode = "hero" | "shelf";

/* the last stroke ends at 120 + 29 * 38 + 440 ms */
const DRAW_MS = 1760;
const FAILSAFE_MS = 3000;

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

export default function Experience({ projects }: { projects: Project[] }) {
  const [mode, setMode] = useState<Mode>("hero");
  const [entered, setEntered] = useState(false);
  const [curtainUp, setCurtainUp] = useState(true);
  const [diving, setDiving] = useState(false);
  const [diveMounted, setDiveMounted] = useState(false);
  const [active, setActive] = useState(Math.min(1, Math.max(0, projects.length - 1)));
  const [detail, setDetail] = useState<{ index: number; rect: DOMRect | null } | null>(null);
  const [contact, setContact] = useState<{ prefill: string; focus: "wa" | "form" } | null>(null);
  const [listOpen, setListOpen] = useState(false);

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

  /*
   * Entrance.
   * The curtain and a fully drawn scribble are in the server HTML.
   * The draw-on only runs when the draw class is set here, under the curtain.
   * The curtain lifts when the plate and cutout are decoded, fonts are ready and
   * the draw has finished. A 3 second failsafe lifts it with the scribble drawn.
   */
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let cancelled = false;
    let done = false;
    let seen = false;
    try {
      seen = sessionStorage.getItem("mystrey-entrance") === "1";
    } catch {
      seen = false;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const draw = !seen && !reduced;

    const runEntrance = () => {
      setEntered(true);
      root.setAttribute("data-in", "1");
      if (reduced) {
        root.querySelectorAll<HTMLElement>(".pre").forEach((el) => {
          el.style.opacity = "1";
        });
        return;
      }

      const letters = Array.from(root.querySelectorAll<HTMLElement>(".wm span"));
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

      root.querySelectorAll<HTMLElement>(".plate, .cutout").forEach((layer) => {
        layer.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 900,
          delay: 150,
          easing: "ease",
          fill: "backwards",
        });
      });
    };

    const lift = () => {
      if (done || cancelled) return;
      done = true;
      window.clearTimeout(failsafe);
      runEntrance();
      try {
        sessionStorage.setItem("mystrey-entrance", "1");
      } catch {
        // ignore
      }
      const el = curtainRef.current;
      const finish = () => {
        if (!cancelled) setCurtainUp(false);
      };
      if (!el || reduced) {
        finish();
        return;
      }
      el.animate([{ transform: "translateY(0)" }, { transform: "translateY(-100%)" }], {
        duration: 700,
        easing: "cubic-bezier(.76,0,.18,1)",
        fill: "forwards",
      }).finished.then(finish, finish);
    };

    const failsafe = window.setTimeout(() => {
      // Failsafe: fully drawn scribble, then lift.
      root.dataset.draw = "3";
      lift();
    }, FAILSAFE_MS);

    const decodeHero = async () => {
      const imgs = Array.from(root.querySelectorAll<HTMLImageElement>(".plate img, .cutout img"));
      await Promise.all(
        imgs.map((img) =>
          typeof img.decode === "function" ? img.decode().catch(() => undefined) : Promise.resolve(),
        ),
      );
    };
    const fonts = document.fonts?.ready ?? Promise.resolve();

    const run = async () => {
      if (draw) {
        root.dataset.draw = "1";
        void root.offsetWidth;
        window.requestAnimationFrame(() => {
          if (cancelled) return;
          root.dataset.draw = "2";
        });
      }
      await Promise.all([fonts, decodeHero()]);
      if (cancelled) return;
      if (draw) await new Promise<void>((resolve) => window.setTimeout(resolve, DRAW_MS));
      if (cancelled) return;
      lift();
    };
    void run();

    return () => {
      cancelled = true;
      window.clearTimeout(failsafe);
    };
  }, []);

  const waitForDive = useCallback(async () => {
    for (let i = 0; i < 40; i += 1) {
      if (diveRef.current) return diveRef.current;
      await wait(16);
    }
    return diveRef.current;
  }, []);

  const enterShelf = useCallback(
    async (origin: string) => {
      if (busy.current || mode === "shelf") return;
      busy.current = true;
      track("dive_start", { source: origin });
      setDiving(true);
      setDiveMounted(true);
      pausedRef.current = true;
      rootRef.current?.setAttribute("data-diving", "1");
      try {
        const dive = await waitForDive();
        if (dive) await dive.enter(() => setMode("shelf"));
        else setMode("shelf");
        /* Leave focus on the page so Enter opens the centre book straight away. */
        if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      } finally {
        setDiving(false);
        setDiveMounted(false);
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
      setListOpen(false);
      setDiving(true);
      setDiveMounted(true);
      rootRef.current?.setAttribute("data-diving", "1");
      try {
        const dive = await waitForDive();
        if (dive) await dive.exit(() => setMode("hero"));
        else setMode("hero");
      } finally {
        setDiving(false);
        setDiveMounted(false);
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

  const activeProject = projects[Math.min(active, projects.length - 1)] ?? projects[0];

  return (
    <div className="experience" ref={rootRef} data-mode={mode} data-diving={diving ? "1" : "0"}>
      <Frame transformRef={transformRef} pausedRef={pausedRef} frameRef={frameRef} lidRef={lidRef} />

      <Wordmark mobile />

      {mode === "shelf" ? (
        <ShelfBoundary fallback={<ShelfFallback projects={projects} onOpen={openDetail} />}>
          <Shelf
            projects={projects}
            visible={mode === "shelf"}
            paused={Boolean(detail || contact || listOpen)}
            onActiveChange={setActive}
            onOpen={openDetail}
            onList={() => setListOpen(true)}
          />
        </ShelfBoundary>
      ) : null}

      {mode === "shelf" && listOpen ? (
        <ListView projects={projects} onOpen={openDetail} onClose={() => setListOpen(false)} />
      ) : null}

      <Ui
        mode={mode}
        diving={diving}
        entered={entered}
        themeDisabled={diving}
        onStudio={() => void exitShelf("studio")}
        onPortfolio={() => void enterShelf("tag")}
        onDiscuss={() => openContact("form")}
      />

      {diveMounted ? <Dive ref={diveRef} transformRef={transformRef} frameRef={frameRef} /> : null}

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

      {contact ? <ContactSheet prefill={contact.prefill} focus={contact.focus} onClose={closeContact} /> : null}

      {curtainUp ? (
        <div className="curtain" ref={curtainRef} aria-hidden="true">
          Mystrey
        </div>
      ) : null}

      <ConsentBanner ready={entered} />

      <span className="sr-only" aria-live="polite">
        {mode === "shelf" && activeProject
          ? `Shelf open. ${activeProject.name}. ${activeProject.status}.`
          : ""}
      </span>
    </div>
  );
}
