"use client";

import { ArrowUpRight, Lock, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { safeUrl, type Project } from "@/lib/projects-seed";

const CASE_SLUGS = new Set(["love-cottage", "phamus-vogue"]);

function readable(hex: string) {
  const clean = hex.replace("#", "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  const r = parseInt(full.slice(0, 2), 16) || 0;
  const g = parseInt(full.slice(2, 4), 16) || 0;
  const b = parseInt(full.slice(4, 6), 16) || 0;
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.6 ? "#14181F" : "#F7FAFF";
}

function Poster({ project }: { project: Project }) {
  const ink = readable(project.colour);
  return (
    <svg viewBox="0 0 474 900" style={{ width: "100%", display: "block" }} role="img" aria-label={`${project.name} poster`}>
      <defs>
        <filter id="ink-rough" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.011" numOctaves="3" seed="7" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="120" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <mask id="ink-mask">
          <g filter="url(#ink-rough)" fill="#fff">
            {[
              [150, 330, 0],
              [340, 600, 120],
              [250, 120, 220],
              [90, 760, 300],
              [400, 250, 360],
              [260, 860, 420],
              [230, 470, 180],
            ].map(([cx, cy, delay], index) => (
              <circle
                key={index}
                cx={cx}
                cy={cy}
                r={0}
                className="ink-circle"
                style={{ animationDelay: `${520 + delay}ms` }}
              />
            ))}
          </g>
        </mask>
      </defs>
      <g mask="url(#ink-mask)">
        <foreignObject x="0" y="0" width="474" height="900">
          <div
            style={{
              width: 474,
              height: 900,
              background: project.colour,
              color: ink,
              display: "flex",
              flexDirection: "column",
              padding: 34,
              boxSizing: "border-box",
            }}
          >
            {project.screenshot_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={project.screenshot_url}
                alt={`${project.name} screenshot`}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : (
              <>
                <div style={{ display: "flex", gap: 6, marginBottom: 18 }}>
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      style={{ width: 10, height: 10, borderRadius: "50%", background: ink, opacity: 0.4 }}
                    />
                  ))}
                </div>
                <div style={{ border: `1px solid ${ink}44`, borderRadius: 4, padding: 20, flex: 1, display: "flex", flexDirection: "column" }}>
                  <span style={{ fontFamily: "var(--font-space-mono)", fontSize: 11, letterSpacing: ".2em", opacity: 0.8 }}>
                    {project.category.toUpperCase()}
                  </span>
                  <strong
                    style={{
                      fontFamily: "var(--font-inter-tight)",
                      fontSize: 46,
                      lineHeight: 0.98,
                      letterSpacing: "-.03em",
                      marginTop: "auto",
                      marginBottom: 18,
                    }}
                  >
                    {project.name}
                  </strong>
                  <span
                    style={{
                      fontFamily: "var(--font-space-mono)",
                      fontSize: 11,
                      letterSpacing: ".18em",
                      borderTop: `1px solid ${ink}44`,
                      paddingTop: 12,
                    }}
                  >
                    {project.status.toUpperCase()}
                  </span>
                </div>
              </>
            )}
          </div>
        </foreignObject>
      </g>
    </svg>
  );
}

export default function Detail({
  project,
  origin,
  onClose,
  onDiscuss,
}: {
  project: Project;
  origin: DOMRect | null;
  onClose: () => void;
  onDiscuss: (project: Project) => void;
}) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const top = origin ? Math.max(0, origin.top) : 0;
    const right = origin ? Math.max(0, window.innerWidth - origin.right) : 0;
    const bottom = origin ? Math.max(0, window.innerHeight - origin.bottom) : 0;
    const left = origin ? Math.max(0, origin.left) : 0;

    if (reduced || !origin) {
      sheet.style.clipPath = "inset(0px round 0px)";
      return;
    }
    sheet.animate(
      [
        { clipPath: `inset(${top}px ${right}px ${bottom}px ${left}px round 3px)` },
        { clipPath: "inset(0px 0px 0px 0px round 0px)" },
      ],
      { duration: 1050, easing: "cubic-bezier(.76,0,.18,1)", fill: "both" },
    );
  }, [origin]);

  useEffect(() => {
    closeRef.current?.focus();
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
        sheet.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, summary, [tabindex]:not([tabindex="-1"])',
        ),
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
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  return (
    <>
      <div className="sheet-backdrop" onClick={onClose} aria-hidden="true" />
      <div className="sheet" ref={sheetRef} role="dialog" aria-modal="true" aria-labelledby="detail-title">
        <button
          ref={closeRef}
          type="button"
          className="btn btn-ghost"
          onClick={onClose}
          style={{ position: "absolute", top: 18, right: 18, zIndex: 5, height: 40 }}
        >
          <X size={16} aria-hidden="true" /> Close
        </button>

        <div className="detail-inner">
          <div>
            {[
              <span key="status" className="status-badge">
                <i aria-hidden="true" /> {project.status}
              </span>,
              <h2
                key="title"
                id="detail-title"
                style={{
                  margin: "14px 0 0",
                  fontFamily: "var(--font-inter-tight)",
                  fontWeight: 600,
                  fontSize: "clamp(44px,5.2vw,80px)",
                  lineHeight: 0.95,
                  letterSpacing: "-.03em",
                  color: "var(--blue)",
                }}
              >
                {project.name}
              </h2>,
              <span key="cat" className="caption-meta" style={{ letterSpacing: ".2em" }}>
                {project.category.toUpperCase()}
              </span>,
              <p key="desc" style={{ margin: "18px 0 0", fontSize: 18, maxWidth: "40ch" }}>
                {project.description}
              </p>,
              <div key="tags" style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 18 }}>
                {project.tags.map((tag) => (
                  <span key={tag} className="chip">
                    {tag}
                  </span>
                ))}
              </div>,
              <div key="actions" style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 26 }}>
                {safeUrl(project.url) ? (
                  <a
                    className="btn btn-primary btn-slide"
                    href={safeUrl(project.url) ?? undefined}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(event) => {
                      event.currentTarget.style.transformOrigin = "left";
                    }}
                  >
                    <span className="label">
                      {project.status === "Live" ? "View live site" : "View preview"}
                    </span>
                    <span className="label-dup" aria-hidden="true">
                      {project.status === "Live" ? "View live site" : "View preview"}
                    </span>
                    <ArrowUpRight size={16} aria-hidden="true" style={{ position: "relative", zIndex: 2 }} />
                  </a>
                ) : (
                  <span className="btn btn-ghost" data-disabled="1" aria-disabled="true">
                    <Lock size={15} aria-hidden="true" /> Private build
                  </span>
                )}
                <button type="button" className="btn btn-ghost" onClick={() => onDiscuss(project)}>
                  Discuss a project like this
                </button>
              </div>,
            ].map((line, index) => (
              <div className="detail-mask" key={index}>
                <div className="detail-line" style={{ animationDelay: `${620 + index * 75}ms` }}>
                  {line}
                </div>
              </div>
            ))}

            {CASE_SLUGS.has(project.slug) ? (
              <details className="case-study">
                <summary>Case study (placeholders, add yours)</summary>
                {project.slug === "love-cottage" ? (
                  <div className="ba">
                    <div className="ba-slot">[add before image]</div>
                    <div className="ba-slot">[add after image]</div>
                  </div>
                ) : (
                  <div style={{ marginTop: 12, fontSize: 14, color: "var(--muted)" }}>
                    <p style={{ margin: "0 0 8px" }}>
                      <strong>Problem:</strong> [add yours]
                    </p>
                    <p style={{ margin: "0 0 8px" }}>
                      <strong>What I built:</strong> [add yours]
                    </p>
                    <p style={{ margin: 0 }}>
                      <strong>Result:</strong> [add yours]
                    </p>
                  </div>
                )}
              </details>
            ) : null}
          </div>

          <div className="poster-wrap">
            <div className="poster">
              <Poster project={project} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
