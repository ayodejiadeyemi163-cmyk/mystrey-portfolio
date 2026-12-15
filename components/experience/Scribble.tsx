"use client";

import { ArrowUpRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { track } from "@/lib/analytics";

export const WHATSAPP_URL =
  "https://wa.me/2348081635986?text=" +
  encodeURIComponent("Hi Mystrey, I saw your portfolio and I would like a website for my business.");

/* A closed loop that seals the whole face. No skin, eyes, nose or mouth can show through. */
const SEAL = [
  "M22 40 C34 14 76 2 118 4 C160 6 200 16 214 44",
  "C226 70 222 116 220 152 C218 202 208 252 184 276",
  "C160 300 118 304 82 290 C46 276 16 248 10 208",
  "C4 168 10 118 12 88 C14 64 14 52 22 40 Z",
].join(" ");

const STROKES: { d: string; w: number }[] = [
  { d: "M4 14 L44 26 L82 12 L120 26 L158 12 L196 24 L226 16", w: 13 },
  { d: "M6 32 L46 44 L84 30 L122 44 L160 30 L198 42 L228 34", w: 11 },
  { d: "M2 50 L42 62 L80 48 L118 62 L156 48 L194 60 L226 52", w: 14 },
  { d: "M6 68 L46 80 L84 66 L122 80 L160 66 L198 78 L230 70", w: 12 },
  { d: "M4 86 L44 98 L82 84 L120 98 L158 84 L196 96 L228 88", w: 15 },
  { d: "M8 104 L48 116 L86 102 L124 116 L162 102 L200 114 L232 106", w: 13 },
  { d: "M10 122 L52 110 L88 124 L126 110 L164 124 L202 112 L230 120", w: 11 },
  { d: "M4 140 L44 152 L84 138 L122 152 L160 138 L198 150 L228 142", w: 14 },
  { d: "M8 158 L50 146 L88 160 L126 146 L164 160 L202 148 L232 156", w: 12 },
  { d: "M2 176 L42 188 L82 174 L120 188 L158 174 L196 186 L228 178", w: 15 },
  { d: "M6 194 L48 182 L86 196 L124 182 L162 196 L200 184 L230 192", w: 12 },
  { d: "M10 212 L52 224 L90 210 L128 224 L166 210 L204 222 L232 214", w: 14 },
  { d: "M8 230 L50 218 L88 232 L126 218 L164 232 L202 220 L230 228", w: 12 },
  { d: "M14 248 L56 260 L94 246 L132 260 L170 246 L208 258 L234 250", w: 13 },
  { d: "M12 266 L54 254 L92 268 L130 254 L168 268 L206 256", w: 11 },
  { d: "M18 284 L60 272 L98 286 L136 272 L174 286 L212 274", w: 10 },
  { d: "M104 22 L120 58 L106 92 L124 128 L108 166 L126 202 L110 250", w: 10 },
  { d: "M150 26 L166 62 L152 96 L168 132 L154 168 L170 204 L156 252", w: 10 },
  { d: "M56 46 L84 78 L64 110 L92 144 L72 176 L98 210 L78 246", w: 9 },
  { d: "M196 52 L174 86 L196 120 L172 154 L194 188 L172 222 L192 258", w: 9 },
  { d: "M30 26 L70 60 L46 96 L84 130 L60 166 L94 200", w: 8 },
  { d: "M214 30 L186 68 L210 102 L182 136 L206 170 L178 204", w: 8 },
  { d: "M128 6 L118 42 L136 78 L122 114 L140 150 L124 186 L140 222 L126 258 L136 290", w: 8 },
  { d: "M74 8 L86 44 L68 80 L90 116 L70 152 L92 188 L72 224 L88 260", w: 8 },
  { d: "M176 10 L160 46 L178 82 L156 118 L176 154 L154 190 L174 226 L158 262", w: 8 },
  { d: "M6 116 L30 148 L10 182 L34 216 L12 250", w: 9 },
  { d: "M222 118 L198 152 L220 186 L196 220 L218 254", w: 9 },
  { d: "M40 4 L52 40 L34 76 L56 112 L36 148 L58 184 L38 220 L56 256", w: 7 },
  { d: "M206 6 L196 42 L214 78 L194 114 L212 150 L192 186 L210 222 L194 258", w: 7 },
  { d: "M12 78 L36 94 L14 108 L40 124 L16 138 L42 154", w: 7 },
  { d: "M218 84 L194 100 L216 116 L192 132 L214 148 L190 164", w: 7 },
];

export default function Scribble() {
  const [open, setOpen] = useState(false);
  const coarse = useRef(false);
  const root = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    coarse.current = window.matchMedia("(hover: none)").matches;
  }, []);

  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  const go = useCallback(() => {
    track("scribble_click");
    window.open(WHATSAPP_URL, "_blank", "noopener,noreferrer");
  }, []);

  const onClick = useCallback(() => {
    if (coarse.current && !open) {
      setOpen(true);
      return;
    }
    go();
  }, [go, open]);

  return (
    <button
      ref={root}
      type="button"
      className={`scratch${open ? " jitter" : ""}`}
      data-open={open ? "1" : "0"}
      data-cursor="Meet"
      aria-label="Meet Mystrey, opens WhatsApp"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setOpen(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") setOpen(false);
      }}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
      onClick={onClick}
    >
      <svg viewBox="0 0 230 300" aria-hidden="true" focusable="false" preserveAspectRatio="none">
        <defs>
          <filter id="scratch-rough" x="-12%" y="-12%" width="124%" height="124%">
            <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="9" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="2" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
        <path className="scratch-fill" d={SEAL} pathLength={1} />
        {STROKES.map((stroke, index) => (
          <path
            key={index}
            d={stroke.d}
            strokeWidth={stroke.w}
            pathLength={1}
            className="scratch-line"
            style={{ "--d": `${120 + index * 38}ms` } as React.CSSProperties}
          />
        ))}
      </svg>
      <span className="scratch-ring" aria-hidden="true" />
      <span className="meet" aria-hidden="true">
        Meet Mystrey
        <ArrowUpRight size={18} strokeWidth={2.4} />
      </span>
    </button>
  );
}
