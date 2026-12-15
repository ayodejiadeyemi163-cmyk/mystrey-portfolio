"use client";

import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getBookArt } from "@/components/books/registry";
import type { Project, Status } from "@/lib/projects-seed";
import { bookTransform, makeGeometry, type Geometry } from "@/lib/shelf";

const COUNT = 12;
const REPEAT = 3;
const GROUPS: Status[] = ["Live", "Live preview", "In build", "Concept"];

type BookNode = {
  root: HTMLButtonElement;
  spine: HTMLElement;
  cover: HTMLElement;
};

export default function Shelf({
  projects,
  visible,
  onActiveChange,
  onOpen,
  onStepPastStart,
}: {
  projects: Project[];
  visible: boolean;
  onActiveChange: (index: number) => void;
  onOpen: (index: number, rect: DOMRect) => void;
  onStepPastStart: () => void;
}) {
  const shelfRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const nodes = useRef<BookNode[]>([]);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const geo = useRef<Geometry | null>(null);
  const s = useRef(1);
  const target = useRef(1);
  const lift = useRef<number[]>(Array(COUNT).fill(0));
  const hovered = useRef<number | null>(null);
  const dragged = useRef(false);
  const tilt = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const [active, setActive] = useState(1);
  const [captionDir, setCaptionDir] = useState<"up" | "down">("up");
  const [tooltip, setTooltip] = useState<{ x: number; y: number; label: string } | null>(null);
  const prevActive = useRef(1);
  const visibleRef = useRef(visible);
  const snapTimer = useRef<number | null>(null);

  const books = useMemo(() => {
    const list: { project: Project; v: number; i: number }[] = [];
    for (let copy = 0; copy < REPEAT; copy++) {
      projects.slice(0, COUNT).forEach((project, i) => {
        list.push({ project, v: copy * COUNT + i, i });
      });
    }
    return list;
  }, [projects]);

  const groups = useMemo(() => {
    return projects.slice(0, COUNT).map((project) => project.status);
  }, [projects]);

  const notify = useCallback(
    (index: number) => {
      setActive((current) => {
        if (current === index) return current;
        setCaptionDir(index > current ? "up" : "down");
        prevActive.current = current;
        return index;
      });
    },
    [],
  );

  useEffect(() => {
    onActiveChange(active);
  }, [active, onActiveChange]);

  useEffect(() => {
    visibleRef.current = visible;
  }, [visible]);

  /* measure and build geometry */
  useEffect(() => {
    const measure = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const narrow = vw <= 768;
      const H = narrow ? Math.min(vw * 0.68, vh * 0.4) : Math.min(vh * 0.47, vw * 0.33);
      const g = makeGeometry(H, narrow);
      geo.current = g;
      const shelf = shelfRef.current;
      if (shelf) {
        shelf.style.setProperty("--H", `${H}px`);
        shelf.style.setProperty("--ws", `${g.ws}px`);
        shelf.style.setProperty("--d", `${g.d}px`);
        shelf.style.setProperty("--cy", narrow ? "43%" : "41%");
      }
      const stage = stageRef.current;
      if (stage) {
        stage.style.top = narrow ? "43%" : "41%";
      }
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  /* collect DOM nodes after render */
  useEffect(() => {
    nodes.current = buttons.current.map((root) => {
      const spine = root?.querySelector<HTMLElement>(".face.spine") ?? null;
      const cover = root?.querySelector<HTMLElement>(".face.cover") ?? null;
      return { root, spine, cover } as unknown as BookNode;
    });
  }, [books.length]);

  /* the one animation loop */
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(50, now - last);
      last = now;
      if (document.hidden) return;
      const g = geo.current;
      if (!g) return;

      const k = dragged.current ? 18 : 5.2;
      s.current += (target.current - s.current) * (1 - Math.exp((-k * dt) / 1000));
      if (Math.abs(target.current - s.current) < 0.0015) s.current = target.current;
      if (s.current >= COUNT * REPEAT) {
        s.current -= COUNT * REPEAT;
        target.current -= COUNT * REPEAT;
      }
      if (s.current < 0) {
        s.current += COUNT * REPEAT;
        target.current += COUNT * REPEAT;
      }

      const rounded = ((Math.round(target.current) % COUNT) + COUNT) % COUNT;
      if (rounded !== prevActive.current) notify(rounded);

      // tilt easing
      const te = 1 - Math.exp((-7 * dt) / 1000);
      tilt.current.x += (tilt.current.tx - tilt.current.x) * te;
      tilt.current.y += (tilt.current.ty - tilt.current.y) * te;

      const breathe = Math.sin((now / 4000) * Math.PI * 2) * 2;

      nodes.current.forEach((node, index) => {
        if (!node || !node.root || !node.spine || !node.cover) return;
        const v = index;
        const projectIndex = index % COUNT;
        const isActive = projectIndex === rounded;
        const liftTarget = hovered.current === index && !isActive ? 1 : 0;
        lift.current[index] += (liftTarget - lift.current[index]) * (1 - Math.exp((-12 * dt) / 1000));

        const t = bookTransform(g, v, s.current, {
          centreIndex: rounded,
          tiltX: isActive ? tilt.current.x : 0,
          tiltY: isActive ? tilt.current.y : 0,
          lift: lift.current[index],
          breathe: isActive ? breathe : 0,
        });

        if (t.hidden) {
          node.root.style.visibility = "hidden";
          return;
        }
        node.root.style.visibility = "visible";
        node.root.style.transform = `translate3d(${t.x.toFixed(2)}px,${t.y.toFixed(
          2,
        )}px,${t.z.toFixed(2)}px) rotateX(${t.rotateX.toFixed(3)}deg) rotateY(${t.rotateY.toFixed(3)}deg)`;
        node.root.style.zIndex = String(Math.round(3000 + t.z));
        node.root.style.opacity = String(Math.max(0, Math.min(1, (g.U * 1.95 - Math.abs(t.u)) / (g.U * 0.45))));
        node.spine.style.setProperty("--shade", t.spineShade.toFixed(3));
        node.cover.style.setProperty("--shade", t.coverShade.toFixed(3));
        node.spine.style.opacity = String(Math.max(0.08, 1 - t.o * 0.94));
      });
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [notify]);

  const snap = useCallback(() => {
    const index = ((Math.round(target.current) % COUNT) + COUNT) % COUNT;
    target.current = Math.round(target.current / COUNT) * COUNT + index;
    if (index === 0 && target.current > s.current + 0.5) {
      // keep going, no special case
    }
  }, []);

  const step = useCallback(
    (direction: number) => {
      if (direction < 0 && Math.round(target.current) <= 1 && Math.abs(s.current - target.current) < 0.4) {
        onStepPastStart();
        return;
      }
      target.current = Math.round(target.current) + direction;
    },
    [onStepPastStart],
  );

  /* wheel, keys, drag */
  useEffect(() => {
    const shelf = shelfRef.current;
    if (!shelf) return;

    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      if (Math.abs(event.deltaY) < 1) return;
      const delta = Math.max(-2.2, Math.min(2.2, event.deltaY / 90));
      target.current += delta;
      if (snapTimer.current) window.clearTimeout(snapTimer.current);
      snapTimer.current = window.setTimeout(snap, 160);
    };

    shelf.addEventListener("wheel", onWheel, { passive: false });

    let startX = 0;
    let startY = 0;
    let startT = target.current;
    let down = false;
    let axis: "x" | "y" | null = null;

    const onDown = (event: PointerEvent) => {
      down = true;
      dragged.current = false;
      startX = event.clientX;
      startY = event.clientY;
      startT = target.current;
      axis = null;
    };
    const onMove = (event: PointerEvent) => {
      if (!down) return;
      const dx = event.clientX - startX;
      const dy = event.clientY - startY;
      if (!axis && Math.hypot(dx, dy) > 8) axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      if (axis === "y") return;
      if (axis === "x") {
        dragged.current = true;
        const g = geo.current;
        const unit = g ? g.ws + g.gap : 40;
        target.current = startT - dx / unit;
      }
    };
    const onUp = () => {
      if (!down) return;
      down = false;
      if (dragged.current) snap();
    };

    const onPointerMove = (event: PointerEvent) => {
      const g = geo.current;
      if (!g) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const cy = g.H * 0 + vh * (window.innerWidth <= 768 ? 0.43 : 0.41);
      const dx = event.clientX - vw / 2;
      const dy = event.clientY - cy;
      if (Math.abs(dx) < g.d * 0.55 && Math.abs(dy) < g.H * 0.55) {
        tilt.current.ty = (dx / (g.d * 0.55)) * 8;
        tilt.current.tx = -(dy / (g.H / 2)) * 5;
      } else {
        tilt.current.ty = dx / vw;
        tilt.current.tx = dy / vh;
      }
    };

    shelf.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    return () => {
      shelf.removeEventListener("wheel", onWheel);
      shelf.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, [snap]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!visibleRef.current) return;
      if (event.key === "ArrowRight") {
        event.preventDefault();
        step(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        step(-1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step]);

  const openBook = useCallback(
    (index: number, el: HTMLElement | undefined) => {
      if (dragged.current) return;
      const rounded = ((Math.round(target.current) % COUNT) + COUNT) % COUNT;
      if (rounded !== index) {
        let diff = index - rounded;
        if (diff > COUNT / 2) diff -= COUNT;
        if (diff < -COUNT / 2) diff += COUNT;
        target.current = Math.round(target.current) + diff;
        return;
      }
      const cover = el?.querySelector<HTMLElement>(".face.cover");
      const rect = cover?.getBoundingClientRect();
      onOpen(index, rect ?? new DOMRect(window.innerWidth / 2, window.innerHeight / 2, 200, 380));
    },
    [onOpen],
  );

  const activeProject = projects[Math.min(active, projects.length - 1)];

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
        <div className="shelf-stage" ref={stageRef}>
          {books.map(({ project, v, i }, index) => {
            const art = getBookArt(project);
            const Spine = art.Spine;
            const Cover = art.Cover;
            return (
              <button
                key={`${project.slug}-${v}`}
                type="button"
                className="book"
                tabIndex={i === active ? 0 : -1}
                aria-label={`${project.name}, ${project.category.toLowerCase()}, ${project.status.toLowerCase()}. Press Enter to open.`}
                data-index={i}
                data-cursor="Open"
                style={{ animationDelay: `${Math.abs(i - 1) * 45}ms` }}
                ref={(el) => {
                  buttons.current[index] = el;
                }}
                onPointerEnter={() => {
                  hovered.current = index;
                }}
                onPointerLeave={() => {
                  if (hovered.current === index) hovered.current = null;
                }}
                onFocus={() => {
                  hovered.current = index;
                }}
                onBlur={() => {
                  if (hovered.current === index) hovered.current = null;
                }}
                onClick={(event) => openBook(i, event.currentTarget)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    openBook(i, event.currentTarget);
                  }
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
        <div className="shelf-floor" />
        <div className="vignette" />
      </div>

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

      <button
        type="button"
        className="shelf-arrow prev"
        aria-label="Previous project"
        onClick={() => step(-1)}
      >
        <ChevronLeft size={20} aria-hidden="true" />
      </button>
      <button
        type="button"
        className="shelf-arrow next"
        aria-label="Next project"
        onClick={() => step(1)}
      >
        <ChevronRight size={20} aria-hidden="true" />
      </button>

      <div className="timeline" role="group" aria-label="Project timeline">
        {projects.slice(0, COUNT).map((project, index) => {
          const start = index === 0 || groups[index - 1] !== project.status;
          return (
            <button
              key={project.slug}
              type="button"
              className="tick"
              data-group-start={start ? "1" : "0"}
              data-label={index % 2 === 0 ? "1" : "0"}
              aria-label={`${project.name}, ${project.status}`}
              onClick={() => {
                const rounded = ((Math.round(target.current) % COUNT) + COUNT) % COUNT;
                target.current = Math.round(target.current) + index - rounded;
              }}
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
            left: `calc(${((active + 0.5) / COUNT) * 100}%)`,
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
