"use client";

export default function CookieSettings({ children = "Cookie settings" }: { children?: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new CustomEvent("mystrey:cookie-settings"))}
    >
      {children}
    </button>
  );
}
