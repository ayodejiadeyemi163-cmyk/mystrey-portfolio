import Link from "next/link";
import ConsentBanner from "@/components/ConsentBanner";
import CookieSettings from "@/components/CookieSettings";
import ThemeToggle from "@/components/ThemeToggle";

export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="legal">
      <header className="legal-header">
        <Link href="/" style={{ fontWeight: 700, letterSpacing: "0.14em", fontSize: 14, color: "var(--ink)" }}>
          MYSTREY
        </Link>
        <ThemeToggle inline />
      </header>
      <main className="legal-inner">
        {children}
        <footer className="legal-footer">
          <Link href="/">Home</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/cookies">Cookies</Link>
          <CookieSettings />
          <span>2026 Mystrey, Lagos, Nigeria</span>
        </footer>
      </main>
      <ConsentBanner ready />
    </div>
  );
}
