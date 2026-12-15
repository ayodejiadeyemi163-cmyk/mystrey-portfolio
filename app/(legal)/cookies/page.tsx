import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Cookies: Mystrey",
  description: "This site sets no cookies of its own. Google Analytics runs only after you accept. How to change your choice.",
  alternates: { canonical: "/cookies" },
};

export default function CookiesPage() {
  return (
    <>
      {/* Have this reviewed by a qualified person before relying on it. */}
      <nav aria-label="Breadcrumb" style={{ fontSize: 13, color: "var(--muted)" }}>
        <Link href="/">Home</Link> / Cookies
      </nav>
      <h1>Cookies</h1>
      <p style={{ fontSize: 13 }}>Last updated December 2026</p>

      <h2>The short version</h2>
      <p>
        This site sets no cookies of its own. Google Analytics runs only after you press Accept. The admin area uses Supabase
        session cookies for the owner only.
      </p>

      <h2>What is stored, and where</h2>
      <ul>
        <li>
          <strong>Cookie choice:</strong> kept in your browser localStorage under the name mystrey-consent. It holds the choice
          and the time you made it. It is not sent to a server.
        </li>
        <li>
          <strong>Theme choice:</strong> kept in localStorage under the name theme. It holds light or dark.
        </li>
        <li>
          <strong>Google Analytics (only after Accept):</strong> sets _ga and _ga_* cookies in your browser. Google receives
          your visit details. I turn on IP anonymisation and turn off advertising features.
        </li>
        <li>
          <strong>Admin login:</strong> Supabase sets session cookies in the owner&apos;s browser only.
        </li>
      </ul>

      <h2>Before you choose</h2>
      <p>Nothing from Google loads. No gtag script, and no request to a Google domain.</p>

      <h2>Changing your mind</h2>
      <p>
        Use the Cookie settings link at the bottom of any page. If you change from Accept to Reject, I stop sending events and
        ask Google to stop, then delete the _ga and _ga_* cookies. You can also clear site data in your browser settings.
      </p>

      <p>
        More on personal data is on the <Link href="/privacy">Privacy page</Link>.
      </p>
    </>
  );
}
