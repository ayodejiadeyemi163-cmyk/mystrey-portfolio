import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page not found: Mystrey",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <div className="legal">
      <main className="legal-inner" style={{ paddingTop: 80 }}>
        <p style={{ fontFamily: "var(--font-space-mono)", fontSize: 12, letterSpacing: ".2em", color: "var(--muted)" }}>
          404
        </p>
        <h1>This page is not here.</h1>
        <p>The link may be old. The work and the contact line are on the home page.</p>
        <p style={{ marginTop: 24 }}>
          <Link
            href="/"
            style={{
              display: "inline-flex",
              alignItems: "center",
              height: 46,
              padding: "0 20px",
              background: "var(--blue)",
              color: "#fff",
              borderRadius: 2,
              fontWeight: 600,
              textDecoration: "none",
            }}
          >
            Back to the studio
          </Link>
        </p>
      </main>
    </div>
  );
}
