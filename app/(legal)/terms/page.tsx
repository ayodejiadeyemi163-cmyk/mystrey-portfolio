import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms: Mystrey",
  description: "How work with Mystrey is agreed: in writing, per project, before work starts.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <>
      {/* Have this reviewed by a qualified person before relying on it. */}
      <nav aria-label="Breadcrumb" style={{ fontSize: 13, color: "var(--muted)" }}>
        <Link href="/">Home</Link> / Terms
      </nav>
      <h1>Terms</h1>
      <p style={{ fontSize: 13 }}>Last updated December 2026</p>

      <h2>How work is agreed</h2>
      <p>
        Every project is agreed in writing before work starts. That written agreement sets the scope, the deliverables, the
        dates and the payment plan for that project.
      </p>

      <h2>Payment, refunds and cancellation</h2>
      <p>
        Payment, refund and cancellation terms are set in the written agreement for each project, before work starts. This page
        does not replace that agreement.
      </p>

      <h2>What I do</h2>
      <p>
        I build websites, platforms and owner admin panels. Web development only.
      </p>

      <h2>What I do not promise</h2>
      <p>
        I do not guarantee specific results, rankings, traffic or sales. I do my part well and I tell you plainly what I see.
      </p>

      <h2>Content and ownership</h2>
      <p>
        You give me the content and the access I need. When the project is paid for, you own the site and its content, as set
        out in the written agreement.
      </p>

      <h2>Questions</h2>
      <p>
        Write to <a href="mailto:devsbymystrey@gmail.com">devsbymystrey@gmail.com</a>.
      </p>
    </>
  );
}
