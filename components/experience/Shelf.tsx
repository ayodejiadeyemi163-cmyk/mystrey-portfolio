"use client";

import { ArrowUpRight, ChevronLeft, ChevronRight, LayoutList } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { getBookArt } from "@/components/books/registry";
import type { Project } from "@/lib/projects-seed";
import { bookTransform, makeGeometry, type Geometry } from "@/lib/shelf";

const MIN_VIRTUAL = 18;

type BookNode = {
  root: HTMLButtonElement | null;
  spine: HTMLElement | null;
  cover: HTMLElement | null;
};

export default function Shelf({
  projects,
  visible,
  paused,
  onActiveChange,
  onOpen,
  onList,
}: {
  projects: Project[];
  visible: boolean;
  paused: boolean;
  onActiveChange: (index: number) => void;
  onOpen: (index: number, rect: DOMRect) => void;
  onList: () => void;
}) {
  const N = Math.max(1, projects.length);
  const copies = Math.max(1, Math.ceil(MIN_VIRTUAL / N));
  const V = N * copies;
  const startIndex = Math.min(1, N - 1);

  const shelfRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const bookRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const hitRefs = useRef<(HTMLDivElement | null)[]>([]);
  const nodes = useRef<BookNode[]>([]);
  const geo = useRef<Geometry | null>(null);
  const s = useRef(startIndex);
  const target = useRef(startIndex);
  const lift = useRef<number[]>([]);
  const hovered = useRef<number | null>(null);
  const dragging = useRef(false);
  const tilt = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const [active, setActive] = useState(startIndex);
  const [captionDir, setCaptionDir] = useState<"up" | "down">("up");
  const [tooltip, setTooltip] = useState<{ x: number; y: number; label: string } | null>(null);
  const prevActive = useRef(startIndex);
  const visibleRef = useRef(visible);
  const pausedRef = useRef(paused);
  const snapTimer = useRef<number | null>(null);
  const kickRef = useRef<() => void>(() => {});

  const wrap = useCallback((x: number) => ((Math.round(x) % N) + N) % N, [N]);

  const books = useMemo(() => {
    const list: { project: Project; v: number; i: number }[] = [];
    for (let copy = 0; copy < copies; copy++) {
      projects.slice(0, N).forEach((project, i) => {
        list.push({ project, v: copy * N + i, i });
      });
    }
    return list;
  }, [projects, N, copies]);

  const notify = useCallback((index: number) => {
    setActive((current) => {
      if (current === index) return current;
      setCaptionDir(index > current ? "up" : "down");
      return index;
    });
  }, []);

  useEffect(() => {
    onActiveChange(active);
  }, [active, onActiveChange]);

  useEffect(() => {
    visibleRef.current = visible;
  }, [visible]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  /* reset when the number of published books changes */
  useEffect(() => {
    s.current = startIndex;
    target.current = startIndex;
    prevActive.current = startIndex;
    setActive(startIndex);
    lift.current = new Array(V).fill(0);
    kickRef.current();
  }, [N, V, startIndex]);

  /* measure: set --H, ws, d, gap, U and rebuild geometry when the shelf is sized */
  const measure = useCallback(() => {
    const shelf = shelfRef.current;
    if (!shelf) return;
    const rect = shelf.getBoundingClientRect();
    const vw = rect.width || window.innerWidth;
    const vh = rect.height || window.innerHeight;
    if (vw < 10 || vh < 10) return;
    const narrow = vw <= 768;
    const H = narrow ? Math.min(vw * 0.68, vh * 0.4) : Math.min(vh * 0.47, vw * 0.33);
    if (!(H > 0)) return;
    const g = makeGeometry(H, narrow);
    geo.current = g;
    shelf.style.setProperty("--H", `${H}px`);
    shelf.style.setProperty("--ws", `${g.ws}px`);
    shelf.style.setProperty("--d", `${g.d}px`);
    shelf.style.setProperty("--cy", "50%");
    shelf.dataset.narrow = narrow ? "1" : "0";
    /* the stage origin sits on the perspective origin so every book shares one baseline */
    if (stageRef.current) stageRef.current.style.top = "50%";
    kickRef.current();
  }, []);

  useLayoutEffect(() => {
    measure();
    const shelf = shelfRef.current;
    const ro = typeof ResizeObserver !== "undefined" && shelf ? new ResizeObserver(measure) : null;
    if (shelf && ro) ro.observe(shelf);
    window.addEventListener("resize", measure);
    window.addEventListener("orientationchange", measure);
    const mo = new MutationObserver(measure);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    document.fonts?.ready.then(measure).catch(() => undefined);
    const onVis = () => {
      if (!document.hidden) kickRef.current();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("orientationchange", measure);
      mo.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [measure, visible, N]);

  /* collect DOM nodes after render */
  useLayoutEffect(() => {
    nodes.current = bookRefs.current.slice(0, V).map((root) => ({
      root,
      spine: root?.querySelector<HTMLElement>(".face.spine") ?? null,
      cover: root?.querySelector<HTMLElement>(".face.cover") ?? null,
    }));
    if (lift.current.length !== V) lift.current = new Array(V).fill(0);
    kickRef.current();
  }, [V, N, books.length]);

  /* the one animation loop. It sleeps when settled or when the tab is hidden. */
  useEffect(() => {
    let raf = 0;
    let running = false;
    let last = performance.now();

    const apply = (now: number): boolean => {
      const g = geo.current;
      const shelf = shelfRef.current;
      if (!g || !shelf) return false;
      const dt = Math.min(50, Math.max(0, now - last));
      last = now;

      const k = dragging.current ? 18 : 5.2;
      s.current += (target.current - s.current) * (1 - Math.exp((-k * dt) / 1000));
      if (Math.abs(target.current - s.current) < 0.0015) s.current = target.current;
      while (s.current >= V) {
        s.current -= V;
        target.current -= V;
      }
      while (s.current < 0) {
        s.current += V;
        target.current += V;
      }

      const te = 1 - Math.exp((-7 * dt) / 1000);
      tilt.current.x += (tilt.current.tx - tilt.current.x) * te;
      tilt.current.y += (tilt.current.ty - tilt.current.y) * te;

      const rounded = wrap(target.current);
      if (rounded !== prevActive.current) {
        prevActive.current = rounded;
        notify(rounded);
      }

      const shelfW = shelf.clientWidth || window.innerWidth;
      const shelfH = shelf.clientHeight || window.innerHeight;
      const cy = shelfH * 0.5;
      const oy = shelfH * 0.5;

      let moving =
        Math.abs(target.current - s.current) > 0.0005 ||
        Math.abs(tilt.current.tx - tilt.current.x) > 0.01 ||
        Math.abs(tilt.current.ty - tilt.current.y) > 0.01;

      nodes.current.forEach((node, index) => {
        if (!node || !node.root) return;
        const isActive = index % N === rounded;
        /* no hover lift: every book stays on the same baseline */
        const t = bookTransform(g, index, s.current, V, {
          tiltX: isActive ? tilt.current.x : 0,
          tiltY: isActive ? tilt.current.y : 0,
          lift: 0,
        });

        if (t.hidden) {
          node.root.style.visibility = "hidden";
        } else {
          node.root.style.visibility = "visible";
          node.root.style.transform = `translate3d(${t.x.toFixed(2)}px,${t.y.toFixed(2)}px,${t.z.toFixed(2)}px) rotateX(${t.rotateX.toFixed(3)}deg) rotateY(${t.rotateY.toFixed(3)}deg)`;
          node.root.style.zIndex = String(Math.round(3000 + t.z));
          node.root.style.opacity = String(Math.max(0, Math.min(1, (g.U * 1.95 - Math.abs(t.u)) / (g.U * 0.45))));
          if (node.spine) {
            node.spine.style.setProperty("--shade", t.spineShade.toFixed(3));
            node.spine.style.opacity = String(Math.max(0.08, 1 - t.o * 0.94));
          }
          if (node.cover) node.cover.style.setProperty("--shade", t.coverShade.toFixed(3));
        }

        /* flat hit area, same place and size as the book on screen */
        const hit = hitRefs.current[index];
        if (!hit) return;
        if (t.hidden) {
          hit.style.visibility = "hidden";
          hit.style.pointerEvents = "none";
          return;
        }
        const rot = (Math.min(90, Math.abs(t.rotateY)) * Math.PI) / 180;
        const w = Math.max(8, (g.ws * Math.cos(rot) + g.d * Math.sin(rot)) * t.sc);
        const h = g.H * t.sc;
        const cx = shelfW / 2 + t.x * t.sc;
        const cyScreen = oy + (cy + t.y - oy) * t.sc;
        hit.style.visibility = "visible";
        hit.style.pointerEvents = "auto";
        hit.style.width = `${w.toFixed(1)}px`;
        hit.style.height = `${h.toFixed(1)}px`;
        hit.style.transform = `translate3d(${(cx - w / 2).toFixed(1)}px,${(cyScreen - h / 2).toFixed(1)}px,0)`;
        hit.style.zIndex = String(Math.round(t.sc * 1000) + (t.o > 0.5 ? 200 : 0));
      });

      return moving;
    };

    const loop = (now: number) => {
      if (document.hidden) {
        running = false;
        return;
      }
      const more = apply(now);
      if (more) {
        raf = requestAnimationFrame(loop);
      } else {
        running = false;
      }
    };

    kickRef.current = () => {
      if (running) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };

    kickRef.current();
    return () => {
      cancelAnimationFrame(raf);
      running = false;
      kickRef.current = () => {};
    };
  }, [N, V, notify, wrap]);

  const snap = useCallback(() => {
    target.current = Math.round(target.current);
    dragging.current = false;
  }, []);

  const step = useCallback(
    (direction: number) => {
      target.current = Math.round(target.current) + direction;
      dragging.current = false;
      kickRef.current();
    },
    [],
  );

  const jumpTo = useCallback(
    (index: number) => {
      const rounded = wrap(target.current);
      let diff = index - rounded;
      if (diff > N / 2) diff -= N;
      if (diff < -N / 2) diff += N;
      target.current = Math.round(target.current) + diff;
      dragging.current = false;
      kickRef.current();
    },
    [N, wrap],
  );

  const openActive = useCallback(() => {
    const rounded = wrap(target.current);
    const nearest = ((Math.round(target.current) % V) + V) % V;
    const root = bookRefs.current[nearest] ?? bookRefs.current[rounded] ?? null;
    const cover = root?.querySelector<HTMLElement>(".face.cover");
    const box = cover?.getBoundingClientRect();
    const rect =
      box && box.width > 2 && box.height > 2
        ? box
        : new DOMRect(window.innerWidth / 2 - 100, window.innerHeight / 2 - 190, 200, 380);
    onOpen(rounded, rect);
  }, [N, V, onOpen, wrap]);

  /* wheel, pointer, tap, tilt. One effect, stable refs. */
  useEffect(() => {
    const shelf = shelfRef.current;
    if (!shelf) return;

    /* One wheel notch or one trackpad swipe moves one book. A burst of small
       wheel events counts as one step until the burst goes quiet. */
    let wheelSum = 0;
    let wheelFired = false;
    let wheelTimer = 0;

    const onWheel = (event: WheelEvent) => {
      if (pausedRef.current) return;
      event.preventDefault();
      let dy = event.deltaY;
      if (event.deltaMode === 1) dy *= 16;
      else if (event.deltaMode === 2) dy *= 400;
      if (Math.abs(dy) < 1) return;
      wheelSum += dy;
      window.clearTimeout(wheelTimer);
      wheelTimer = window.setTimeout(() => {
        wheelSum = 0;
        wheelFired = false;
      }, 140);
      if (wheelFired) return;
      if (Math.abs(wheelSum) >= 40) {
        wheelFired = true;
        step(Math.sign(wheelSum));
      }
    };

    shelf.addEventListener("wheel", onWheel, { passive: false });

    let down = false;
    let pointerId = -1;
    let startX = 0;
    let startY = 0;
    let startT = 0;
    let startTime = 0;
    let moved = false;
    let axis: "x" | "y" | null = null;

    const onDown = (event: PointerEvent) => {
      if (pausedRef.current) return;
      if (event.pointerType === "mouse" && event.button !== 0) return;
      down = true;
      pointerId = event.pointerId;
      startX = event.clientX;
      startY = event.clientY;
      startT = target.current;
      startTime = performance.now();
      moved = false;
      axis = null;
      try {
        shelf.setPointerCapture(event.pointerId);
      } catch {
        // capture is optional
      }
    };

    const onMove = (event: PointerEvent) => {
      if (!down || event.pointerId !== pointerId) return;
      const dx = event.clientX - startX;
      const dy = event.clientY - startY;
      if (!axis && Math.hypot(dx, dy) > 8) {
        axis = Math.abs(dx) >= Math.abs(dy) ? "x" : "y";
        moved = true;
        dragging.current = true;
      }
      if (axis === "x") {
        const g = geo.current;
        const unit = g ? g.ws + g.gap : 40;
        target.current = startT - dx / unit;
        kickRef.current();
      }
    };

    const finish = (event: PointerEvent, cancelled: boolean) => {
      if (!down || event.pointerId !== pointerId) return;
      down = false;
      const dt = performance.now() - startTime;
      const dist = Math.hypot(event.clientX - startX, event.clientY - startY);
      if (!cancelled && !moved && dist < 8 && dt < 500) {
        const stack = document.elementsFromPoint(event.clientX, event.clientY);
        const hit = stack.find(
          (el): el is HTMLElement => el instanceof HTMLElement && el.classList.contains("hit") && el.dataset.index !== undefined,
        );
        if (hit) {
          const index = Number(hit.dataset.index);
          const rounded = wrap(target.current);
          if (index === rounded && Math.abs(target.current - Math.round(target.current)) < 0.51) {
            openActive();
          } else {
            jumpTo(index);
          }
        }
      } else if (moved || cancelled) {
        snap();
      }
      dragging.current = false;
      kickRef.current();
    };

    const onUp = (event: PointerEvent) => finish(event, false);
    const onCancel = (event: PointerEvent) => finish(event, true);

    const onHover = (event: PointerEvent) => {
      const g = geo.current;
      if (!g) return;
      const box = shelf.getBoundingClientRect();
      const vw = box.width || window.innerWidth;
      const vh = box.height || window.innerHeight;
      const cy = box.top + vh * 0.5;
      const dx = event.clientX - (box.left + vw / 2);
      const dy = event.clientY - cy;
      if (Math.abs(dx) < g.d * 0.55 && Math.abs(dy) < g.H * 0.55) {
        tilt.current.ty = (dx / (g.d * 0.55)) * 8;
        tilt.current.tx = -(dy / (g.H / 2)) * 5;
      } else {
        tilt.current.ty = dx / vw;
        tilt.current.tx = dy / vh;
      }
      const hit = (event.target as HTMLElement | null)?.closest?.<HTMLElement>(".hit");
      hovered.current = hit?.dataset.v !== undefined ? Number(hit.dataset.v) : null;
      kickRef.current();
    };

    const onLeave = () => {
      hovered.current = null;
      tilt.current.tx = 0;
      tilt.current.ty = 0;
      kickRef.current();
    };

    shelf.addEventListener("pointerdown", onDown);
    shelf.addEventListener("pointermove", onHover, { passive: true });
    shelf.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
    return () => {
      shelf.removeEventListener("wheel", onWheel);
      shelf.removeEventListener("pointerdown", onDown);
      shelf.removeEventListener("pointermove", onHover);
      shelf.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      if (snapTimer.current) window.clearTimeout(snapTimer.current);
      window.clearTimeout(wheelTimer);
    };
  }, [jumpTo, openActive, snap, step, wrap]);

  /* keys: arrows step, Enter opens */
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!visibleRef.current || pausedRef.current) return;
      const el = event.target as HTMLElement | null;
      const tag = el?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (event.key === "ArrowRight") {
        event.preventDefault();
        step(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        step(-1);
      } else if (event.key === "Enter") {
        /* Enter opens the centre book. Controls outside the shelf keep their own Enter. */
        if (
          el?.closest(
            "a, input, textarea, select, .nav-tag, .theme-toggle, .list-toggle, .centre-logo, .sheet, .contact-sheet, .project-list",
          )
        )
          return;
        event.preventDefault();
        openActive();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openActive, step]);

  const activeProject = projects[active] ?? projects[0];
  const groups = useMemo(() => projects.slice(0, N).map((project) => project.status), [projects, N]);

  if (!activeProject) return null;

  return (
    <>
      <div className="halftone left" aria-hidden="true">
        SELECTED
      </div>
      <div className="halftone right" aria-hidden="true">
        WORK
      </div>

      <div
        className="shelf"
        ref={shelfRef}
        data-visible={visible ? "1" : "0"}
        style={{ opacity: visible ? 1 : 0, transition: "opacity 220ms ease" }}
      >
        <div className="shelf-stage" ref={stageRef} aria-hidden="true">
          {books.map(({ project, v, i }) => {
            const art = getBookArt(project);
            const Spine = art.Spine;
            const Cover = art.Cover;
            return (
              <button
                key={`${project.slug}-${v}`}
                type="button"
                className="book"
                tabIndex={-1}
                aria-label={`${project.name}, ${project.category.toLowerCase()}, ${project.status.toLowerCase()}.`}
                style={{ animationDelay: `${Math.abs(i - 1) * 45}ms` }}
                ref={(el) => {
                  bookRefs.current[v] = el;
                }}
              >
                <span className="face spine">
                  <Spine />
                </span>
                <span className="face cover">
                  <Cover />
                  {project.url ? (
                    <span
                      className="play-ring"
                      aria-hidden="true"
                      style={{
                        position: "absolute",
                        right: "calc(var(--H) * 0.05)",
                        bottom: "calc(var(--H) * 0.05)",
                        width: 42,
                        height: 42,
                        borderRadius: "50%",
                        background: "rgba(255,255,255,.9)",
                        color: "#0A0D14",
                        display: "grid",
                        placeItems: "center",
                        boxShadow: "0 8px 18px rgba(10,13,20,.28)",
                        transform: visible ? "scale(1)" : "scale(0)",
                        transition: "transform 500ms cubic-bezier(.3,1.5,.5,1)",
                      }}
                    >
                      <ArrowUpRight size={19} strokeWidth={2.2} />
                    </span>
                  ) : null}
                  {project.status === "Concept" ? (
                    <span
                      aria-hidden="true"
                      style={{
                        position: "absolute",
                        inset: 0,
                        border: "2px dashed rgba(255,255,255,.45)",
                        borderRadius: 2,
                        pointerEvents: "none",
                      }}
                    />
                  ) : null}
                </span>
              </button>
            );
          })}
        </div>

        <div className="shelf-hits">
          {books.map(({ v, i }) => (
            <div
              key={v}
              className="hit"
              data-index={i}
              data-v={v}
              data-book="1"
              data-cursor="Open"
              aria-hidden="true"
              ref={(el) => {
                hitRefs.current[v] = el;
              }}
            />
          ))}
        </div>

        <div className="shelf-floor" />
        <div className="vignette" />
      </div>

      <button type="button" className="list-toggle" onClick={onList} aria-label="Open list view">
        <LayoutList size={16} aria-hidden="true" />
        List
      </button>

      <div className={`caption ${captionDir === "up" ? "enter-up" : "enter-down"}`} aria-live="polite">
        <span className="caption-mask">
          <span className="caption-title" key={activeProject.slug}>
            {activeProject.name}
          </span>
        </span>
        <span className="caption-rule" />
        <span className="caption-meta">
          {activeProject.status} . {activeProject.category}
        </span>
      </div>

      <button type="button" className="shelf-arrow prev" aria-label="Previous project" onClick={() => step(-1)}>
        <ChevronLeft size={20} aria-hidden="true" />
      </button>
      <button type="button" className="shelf-arrow next" aria-label="Next project" onClick={() => step(1)}>
        <ChevronRight size={20} aria-hidden="true" />
      </button>

      <div
        className="timeline"
        role="group"
        aria-label="Project timeline"
        style={{ gridTemplateColumns: `repeat(${N}, 1fr)` }}
      >
        {projects.slice(0, N).map((project, index) => {
          const start = index === 0 || groups[index - 1] !== project.status;
          return (
            <button
              key={project.slug}
              type="button"
              className="tick"
              data-group-start={start ? "1" : "0"}
              data-label={index % 2 === 0 ? "1" : "0"}
              aria-label={`${project.name}, ${project.status}`}
              onClick={() => jumpTo(index)}
              onPointerEnter={(event) => {
                const box = event.currentTarget.getBoundingClientRect();
                setTooltip({ x: box.left + box.width / 2, y: box.top, label: project.name });
              }}
              onPointerLeave={() => setTooltip(null)}
            >
              <i aria-hidden="true" />
              <span>
                {start
                  ? project.status === "Live preview"
                    ? "PREVIEW"
                    : project.status === "In build"
                      ? "BUILD"
                      : project.status.toUpperCase()
                  : ""}
              </span>
            </button>
          );
        })}
        <span
          className="tick-dot"
          style={{
            left: `calc(${((active + 0.5) / N) * 100}%)`,
            top: "auto",
            bottom: -14,
            position: "absolute",
          }}
          aria-hidden="true"
        />
      </div>

      {tooltip ? (
        <span className="tooltip" style={{ left: tooltip.x, top: tooltip.y }}>
          {tooltip.label}
        </span>
      ) : null}
    </>
  );
}
