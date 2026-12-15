"use client";

import { ArrowUpRight, LayoutList, Lock, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { getBookArt } from "@/components/books/registry";
import { safeUrl, type Project } from "@/lib/projects-seed";

type Filter = "all" | "live" | "build" | "concept";

const CHIPS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "live", label: "Live" },
  { id: "build", label: "In build" },
  { id: "concept", label: "Concept" },
];

function matches(project: Project, filter: Filter) {
  if (filter === "all") return true;
  if (filter === "live") return project.status === "Live" || project.status === "Live preview";
  if (filter === "build") return project.status === "In build";
  return project.status === "Concept";
}

function action(project: Project) {
  const href = safeUrl(project.url);
  if (!href) return { label: "Private build", href: null };
  if (project.status === "Live") return { label: "View live site", href };
  return { label: "View preview", href };
}

export default function ListView({
  projects,
  onOpen,
  onClose,
}: {
  projects: Project[];
  onOpen: (index: number, rect: DOMRect) => void;
  onClose?: () => void;
}) {
  const [filter, setFilter] = useState<Filter>("all");

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose?.();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const rows = useMemo(
    () =>
      projects
        .map((project, index) => ({ project, index }))
        .filter(({ project }) => matches(project, filter)),
    [projects, filter],
  );

  return (
    <div className="project-list" role="dialog" aria-modal="true" aria-labelledby="list-title">
      <div className="list-head">
        <div className="list-head-row">
          <h2 id="list-title">All projects</h2>
          {onClose ? (
            <button type="button" className="btn btn-ghost list-close" onClick={onClose}>
              <X size={16} aria-hidden="true" /> Close
            </button>
          ) : null}
        </div>
        <div className="list-chips" role="group" aria-label="Filter projects">
          {CHIPS.map((chip) => (
            <button
              key={chip.id}
              type="button"
              className="chip-btn"
              aria-pressed={filter === chip.id}
              data-on={filter === chip.id ? "1" : "0"}
              onClick={() => setFilter(chip.id)}
            >
              {chip.label}
            </button>
          ))}
        </div>
      </div>

      <div className="list-cards">
        {rows.length === 0 ? <p className="list-empty">No projects in this group yet.</p> : null}
        {rows.map(({ project, index }) => {
          const art = getBookArt(project);
          const Cover = art.Cover;
          const act = action(project);
          return (
            <article className="list-card" key={project.slug}>
              <button
                type="button"
                className="list-card-body"
                onClick={(event) => onOpen(index, event.currentTarget.getBoundingClientRect())}
                aria-label={`Open details for ${project.name}`}
              >
                <span className="list-cover" aria-hidden="true" style={{ "--H": "132px" } as React.CSSProperties}>
                  <span className="list-cover-in">
                    <Cover />
                  </span>
                </span>
                <span className="list-text">
                  <span className="list-title">{project.name}</span>
                  <span className="list-meta">
                    <span className="status-badge">
                      <i aria-hidden="true" /> {project.status}
                    </span>
                    <span className="list-cat">{project.category}</span>
                  </span>
                  <span className="list-desc">{project.description}</span>
                  <span className="list-tags">
                    {project.tags.map((tag) => (
                      <span key={tag} className="chip">
                        {tag}
                      </span>
                    ))}
                  </span>
                </span>
              </button>
              {act.href ? (
                <a
                  className="btn btn-primary list-action"
                  href={act.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {act.label}
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              ) : (
                <span className="btn btn-ghost list-action" data-disabled="1" aria-disabled="true">
                  <Lock size={14} aria-hidden="true" /> {act.label}
                </span>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}

/** Fallback shown when the 3D shelf throws. The list always stays reachable. */
export function ShelfFallback({
  projects,
  onOpen,
}: {
  projects: Project[];
  onOpen: (index: number, rect: DOMRect) => void;
}) {
  const [open, setOpen] = useState(true);
  if (open) {
    return <ListView projects={projects} onOpen={onOpen} onClose={() => setOpen(false)} />;
  }
  return (
    <div className="project-list project-list-closed">
      <p>The 3D shelf could not load.</p>
      <button type="button" className="btn btn-primary" onClick={() => setOpen(true)}>
        <LayoutList size={16} aria-hidden="true" /> Open project list
      </button>
    </div>
  );
}
