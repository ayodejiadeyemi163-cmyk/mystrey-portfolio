import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy: Mystrey",
  description: "What Mystrey collects through this site, why, and your rights under the Nigeria Data Protection Act 2023.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <>
      {/* Have this reviewed by a qualified person before relying on it. */}
      <nav aria-label="Breadcrumb" style={{ fontSize: 13, color: "var(--muted)" }}>
        <Link href="/">Home</Link> / Privacy
      </nav>
      <h1>Privacy</h1>
      <p style={{ fontSize: 13 }}>Last updated December 2026</p>

      <h2>Who runs this site</h2>
      <p>
        This site is run by Mystrey, a freelance web developer in Lagos, Nigeria. For anything on this page, write to{" "}
        <a href="mailto:devsbymystrey@gmail.com">devsbymystrey@gmail.com</a>.
      </p>

      <h2>What I collect</h2>
      <ul>
        <li>From the contact form: your name, your contact detail (email or phone) and your message.</li>
        <li>A salted hash of your IP address. The raw IP is never stored. I use the hash only to limit spam.</li>
        <li>Analytics, only if you press Accept in the cookie banner. This counts visits with Google Analytics.</li>
      </ul>

      <h2>Why I collect it</h2>
      <p>
        To read your message and reply to you. To stop spam and abuse. To see which pages people find helpful, and only when
        you agree to analytics.
      </p>

      <h2>Who processes it</h2>
      <ul>
        <li>Supabase: stores the messages in a database.</li>
        <li>Resend: sends me an email alert when a message arrives.</li>
        <li>Vercel: hosts the site.</li>
        <li>Google Analytics: counts visits, and only after you accept.</li>
      </ul>

      <h2>Your rights</h2>
      <p>
        Under the Nigeria Data Protection Act 2023 you can ask to see the data I hold about you, ask me to correct it, or ask
        me to delete it. You can also withdraw your analytics choice at any time with the Cookie settings link. To use a
        right, email <a href="mailto:devsbymystrey@gmail.com">devsbymystrey@gmail.com</a>.
      </p>

      <h2>How long I keep messages</h2>
      <p>[owner to set how long messages are kept]</p>

      <h2>Cookies</h2>
      <p>
        The site sets no cookies of its own. See the <Link href="/cookies">Cookies page</Link> for the full list.
      </p>
    </>
  );
}
