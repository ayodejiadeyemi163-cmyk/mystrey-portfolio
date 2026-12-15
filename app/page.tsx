import type { Metadata } from "next";
import { headers } from "next/headers";
import Experience from "@/components/experience/Experience";
import { getPublishedProjects } from "@/lib/projects";
import { safeUrl } from "@/lib/projects-seed";

export const metadata: Metadata = {
  title: "Mystrey: Web Developer in Lagos, Nigeria",
  description:
    "Websites for Nigerian businesses that look international. Web development only: live work, builds in progress and a direct WhatsApp line.",
  alternates: { canonical: "/" },
};

const FAQ = [
  {
    q: "How long does a site take?",
    a: "It depends on the size and how fast content arrives. I give you a clear plan after the brief.",
  },
  {
    q: "Can I update it myself?",
    a: "Yes. Where it makes sense I build an owner admin panel and show you how to use it.",
  },
  {
    q: "Do you build online stores and payments?",
    a: "Yes, including product uploads and Opay payments.",
  },
  {
    q: "Do you handle my domain and hosting?",
    a: "Yes. I can help you set both up and explain what you own.",
  },
  {
    q: "Can you redesign my existing site?",
    a: "Yes. Love Cottage was a full revamp of an existing site.",
  },
];

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://mystrey.vercel.app";

export default async function HomePage() {
  const projects = await getPublishedProjects();
  const nonce = (await headers()).get("x-nonce") || undefined;

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfessionalService",
        name: "Mystrey",
        description:
          "Mystrey is a freelance web developer in Lagos, Nigeria. Web development only: websites, platforms and owner admin panels.",
        url: siteUrl,
        areaServed: { "@type": "City", name: "Lagos" },
        addressCountry: "NG",
        email: "devsbymystrey@gmail.com",
        telephone: "+2348081635986",
        knowsAbout: ["Web development", "Next.js", "Supabase", "Admin panels", "Online stores"],
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQ.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
    ],
  };

  return (
    <>
      <Experience projects={projects} />

      <section className="sr-only" aria-label="Selected work">
        <h2>Selected work</h2>
        <p>Web development only. No other services.</p>
        <ul>
          {projects.map((project) => (
            <li key={project.slug}>
              <h3>{project.name}</h3>
              <p>
                {project.description} Status: {project.status}. Category: {project.category}.
              </p>
              {safeUrl(project.url) ? (
                <a href={safeUrl(project.url) ?? undefined} target="_blank" rel="noopener noreferrer">
                  {project.status === "Live" ? "View live site" : "View preview"}: {project.name}
                </a>
              ) : (
                <p>Private build.</p>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="sr-only" aria-label="Questions and answers">
        <h2>Questions</h2>
        {FAQ.map((item) => (
          <div key={item.q}>
            <h3>{item.q}</h3>
            <p>{item.a}</p>
          </div>
        ))}
        <h2>Contact</h2>
        <p>
          WhatsApp and phone: <a href="tel:+2348081635986">+234 808 163 5986</a>. Email:{" "}
          <a href="mailto:devsbymystrey@gmail.com">devsbymystrey@gmail.com</a>.
        </p>
      </section>

      <script
        type="application/ld+json"
        nonce={nonce}
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
