"use client";

import { ArrowDown, ArrowUp, Pencil, Plus } from "lucide-react";
import { useState } from "react";
import type { Project } from "@/lib/projects-seed";
import { addBook, moveBook, updateBook } from "@/app/admin/actions";

export default function BooksClient({ books, saved }: { books: Project[]; saved: boolean }) {
  const [editing, setEditing] = useState<string | null>(null);
  const active = books.find((book) => book.slug === editing);

  return (
    <>
      <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", marginBottom: 14 }}>
        <form action={addBook}>
          <button type="submit" className="admin-btn primary">
            <Plus size={14} aria-hidden="true" /> Add book
          </button>
        </form>
        {saved ? <span style={{ fontSize: 13, color: "var(--blue)" }}>Saved. The shelf updates within a minute.</span> : null}
      </div>

      {books.map((book) => (
        <article className="admin-card" key={book.slug} style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          <span
            aria-hidden="true"
            style={{ width: 34, height: 52, background: book.colour, borderRadius: 2, flex: "0 0 auto", border: "1px solid var(--line)" }}
          />
          <div style={{ flex: 1, minWidth: 180 }}>
            <strong style={{ display: "block" }}>{book.name}</strong>
            <span style={{ fontSize: 12, color: "var(--muted)" }}>
              {book.category} . {book.status} . {book.published ? "published" : "hidden"} . order {book.sort_order}
            </span>
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            <form action={moveBook}>
              <input type="hidden" name="id" value={book.id ?? ""} />
              <input type="hidden" name="direction" value="up" />
              <button type="submit" className="admin-btn" aria-label={`Move ${book.name} up`}>
                <ArrowUp size={14} aria-hidden="true" />
              </button>
            </form>
            <form action={moveBook}>
              <input type="hidden" name="id" value={book.id ?? ""} />
              <input type="hidden" name="direction" value="down" />
              <button type="submit" className="admin-btn" aria-label={`Move ${book.name} down`}>
                <ArrowDown size={14} aria-hidden="true" />
              </button>
            </form>
            <button type="button" className="admin-btn" onClick={() => setEditing(book.slug)}>
              <Pencil size={13} aria-hidden="true" /> Edit
            </button>
          </div>
        </article>
      ))}

      {active ? (
        <div className="admin-drawer" role="dialog" aria-modal="true" aria-labelledby="book-editor-title">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h2 id="book-editor-title" style={{ fontSize: 19, margin: 0 }}>
              Edit book
            </h2>
            <button type="button" className="admin-btn" onClick={() => setEditing(null)}>
              Close
            </button>
          </div>
          <form action={updateBook}>
            <input type="hidden" name="id" value={active.id ?? ""} />
            <label className="admin-label" htmlFor="book-name">
              Name
            </label>
            <input id="book-name" name="name" defaultValue={active.name} maxLength={80} className="admin-input" required />

            <label className="admin-label" htmlFor="book-category">
              Category
            </label>
            <select id="book-category" name="category" defaultValue={active.category} className="admin-select">
              {["Website", "Platform", "App"].map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>

            <label className="admin-label" htmlFor="book-status">
              Status
            </label>
            <select id="book-status" name="status" defaultValue={active.status} className="admin-select">
              {["Live", "Live preview", "In build", "Concept"].map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>

            <label className="admin-label" htmlFor="book-colour">
              Colour
            </label>
            <input
              id="book-colour"
              name="colour"
              type="color"
              defaultValue={active.colour}
              className="admin-input"
              style={{ height: 40, padding: 4 }}
            />

            <label className="admin-label" htmlFor="book-desc">
              Description (max 140)
            </label>
            <textarea
              id="book-desc"
              name="description"
              defaultValue={active.description}
              maxLength={140}
              className="admin-textarea"
              required
            />

            <label className="admin-label" htmlFor="book-tags">
              Tags, comma separated
            </label>
            <input id="book-tags" name="tags" defaultValue={active.tags.join(", ")} className="admin-input" />

            <label className="admin-label" htmlFor="book-url">
              Live URL (https only)
            </label>
            <input id="book-url" name="url" defaultValue={active.url ?? ""} className="admin-input" placeholder="https://" />

            <label className="admin-label" htmlFor="book-shot">
              Screenshot (JPEG, PNG or WebP, max 2MB)
            </label>
            <input id="book-shot" name="screenshot" type="file" accept="image/jpeg,image/png,image/webp" className="admin-input" />

            <label className="admin-label" style={{ display: "flex", gap: 8, alignItems: "center", textTransform: "none" }}>
              <input type="checkbox" name="published" value="true" defaultChecked={active.published} /> Published
            </label>

            <button type="submit" className="admin-btn primary" style={{ marginTop: 16, height: 42, width: "100%" }}>
              Save book
            </button>
          </form>
          <p style={{ fontSize: 12, color: "var(--muted)", marginTop: 12 }}>
            The public shelf is revalidated on save, so the change shows within a minute or sooner.
          </p>
        </div>
      ) : null}
    </>
  );
}
