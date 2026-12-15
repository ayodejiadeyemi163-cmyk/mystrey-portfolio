"use client";

import { useEffect, useRef, useState } from "react";
import { LID_QUAD } from "@/lib/lid";

type Pt = { x: number; y: number };

/**
 * Tuning tool for the laptop lid. It only exists when the URL has ?debug=1.
 * Drag the four handles, then read the printed coordinates from the console and
 * paste them into LID_QUAD in lib/lid.ts.
 */
export default function LidDebug() {
  const [enabled, setEnabled] = useState(false);
  const [points, setPoints] = useState<Pt[]>(LID_QUAD);
  const dragIndex = useRef<number | null>(null);
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setEnabled(params.get("debug") === "1");
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const onMove = (event: PointerEvent) => {
      const index = dragIndex.current;
      const box = layer.current?.parentElement?.getBoundingClientRect();
      if (index === null || !box) return;
      const scale = box.width / 1440;
      setPoints((current) =>
        current.map((point, i) =>
          i === index
            ? {
                x: Math.round((event.clientX - box.left) / scale),
                y: Math.round((event.clientY - box.top) / scale),
              }
            : point,
        ),
      );
    };
    const onUp = () => {
      if (dragIndex.current === null) return;
      dragIndex.current = null;
      setPoints((current) => {
        // eslint-disable-next-line no-console
        console.log("LID_QUAD", JSON.stringify(current));
        return current;
      });
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div ref={layer} style={{ position: "absolute", inset: 0, zIndex: 60, pointerEvents: "none" }}>
      <svg viewBox="0 0 1440 960" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        <polygon
          points={points.map((p) => `${p.x},${p.y}`).join(" ")}
          fill="rgba(124,203,255,.16)"
          stroke="#0A6FB0"
          strokeWidth={2}
        />
      </svg>
      {points.map((point, index) => (
        <span
          key={index}
          role="button"
          aria-label={`Lid corner ${index + 1}`}
          onPointerDown={(event) => {
            event.preventDefault();
            dragIndex.current = index;
          }}
          style={{
            position: "absolute",
            left: point.x - 14,
            top: point.y - 14,
            width: 28,
            height: 28,
            borderRadius: "50%",
            background: "#0A6FB0",
            border: "2px solid #fff",
            pointerEvents: "auto",
            cursor: "grab",
          }}
        />
      ))}
      <div
        style={{
          position: "absolute",
          left: 14,
          top: 250,
          background: "#0A0D14",
          color: "#fff",
          padding: 8,
          fontFamily: "monospace",
          fontSize: 13,
          pointerEvents: "auto",
        }}
      >
        {points.map((p) => `${p.x},${p.y}`).join(" / ")}
      </div>
    </div>
  );
}
