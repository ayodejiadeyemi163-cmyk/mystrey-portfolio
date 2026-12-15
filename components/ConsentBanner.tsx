"use client";

import Script from "next/script";
import { useCallback, useEffect, useState } from "react";
import { readConsent, revokeAnalytics, writeConsent, type ConsentChoice } from "@/lib/analytics";

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

export default function ConsentBanner({ ready }: { ready: boolean }) {
  const [open, setOpen] = useState(false);
  const [accepted, setAccepted] = useState(false);

  useEffect(() => {
    const stored = readConsent();
    if (stored?.choice === "accept") setAccepted(true);
    if (!stored) {
      const timer = window.setTimeout(() => setOpen(true), ready ? 0 : 3200);
      return () => window.clearTimeout(timer);
    }
  }, [ready]);

  useEffect(() => {
    const reopen = () => setOpen(true);
    window.addEventListener("mystrey:cookie-settings", reopen);
    return () => window.removeEventListener("mystrey:cookie-settings", reopen);
  }, []);

  const choose = useCallback((choice: ConsentChoice) => {
    writeConsent(choice);
    setOpen(false);
    if (choice === "accept") {
      setAccepted(true);
    } else {
      setAccepted(false);
      revokeAnalytics();
    }
  }, []);

  return (
    <>
      {accepted && GA_ID ? (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
            strategy="afterInteractive"
          />
          <Script id="ga-init" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = gtag;
gtag('js', new Date());
gtag('config', '${GA_ID}', { anonymize_ip: true, allow_google_signals: false, allow_ad_personalization_signals: false });`}
          </Script>
        </>
      ) : null}

      {open ? (
        <div className="consent" role="region" aria-label="Cookie consent">
          <p style={{ margin: 0 }}>
            I use Google Analytics to count visits. It only runs if you accept.{" "}
            <a href="/cookies" style={{ color: "var(--blue)" }}>
              Cookie policy
            </a>
            .
          </p>
          <div className="row">
            <button type="button" data-kind="accept" onClick={() => choose("accept")}>
              Accept
            </button>
            <button type="button" onClick={() => choose("reject")}>
              Reject
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
