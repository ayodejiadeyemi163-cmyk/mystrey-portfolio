"use client";

import { Copy } from "lucide-react";
import { useState } from "react";

export default function CopyButton({ value }: { value: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="admin-btn"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setDone(true);
          window.setTimeout(() => setDone(false), 1400);
        } catch {
          setDone(false);
        }
      }}
    >
      <Copy size={13} aria-hidden="true" />
      {done ? "Copied" : "Copy contact"}
    </button>
  );
}
