"use client";

export type ConsentChoice = "accept" | "reject";

export type StoredConsent = {
  version: 1;
  choice: ConsentChoice;
  timestamp: number;
};

const KEY = "mystrey-consent";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
    [key: `ga-disable-${string}`]: boolean | undefined;
  }
}

export function readConsent(): StoredConsent | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredConsent;
    if (parsed && parsed.version === 1 && (parsed.choice === "accept" || parsed.choice === "reject")) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function writeConsent(choice: ConsentChoice): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ version: 1, choice, timestamp: Date.now() }));
  } catch {
    // Storage blocked. The banner still works for this visit.
  }
}

export function hasAnalyticsConsent(): boolean {
  return readConsent()?.choice === "accept";
}

export function revokeAnalytics(): void {
  const id = process.env.NEXT_PUBLIC_GA_ID;
  if (!id) return;
  window[`ga-disable-${id}`] = true;
  try {
    const names = document.cookie.split(";").map((part) => part.split("=")[0].trim());
    for (const name of names) {
      if (name === "_ga" || name.startsWith("_ga_") || name === "_gid") {
        for (const domain of [location.hostname, `.${location.hostname}`]) {
          document.cookie = `${name}=; Max-Age=0; path=/; domain=${domain}`;
        }
        document.cookie = `${name}=; Max-Age=0; path=/`;
      }
    }
  } catch {
    // Nothing to clear.
  }
}

/** Send one of the five agreed events. Personal data never goes in. */
export function track(event: string, params: Record<string, string | number | boolean> = {}): void {
  if (!hasAnalyticsConsent()) return;
  if (typeof window.gtag !== "function") return;
  window.gtag("event", event, params);
}
