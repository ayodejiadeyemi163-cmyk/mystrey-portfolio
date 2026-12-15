"use client";

import { useRef, useState } from "react";

export default function Lanyard() {
  const [swing, setSwing] = useState(false);
  const timer = useRef<number | null>(null);

  return (
    <div
      className={`lanyard pre${swing ? " swinging" : ""}`}
      aria-hidden="true"
      onPointerEnter={(event) => {
        if (event.pointerType !== "mouse") return;
        setSwing(true);
        if (timer.current) window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setSwing(false), 1400);
      }}
    >
      <div className="lanyard-inner">
        <svg width="220" height="200" viewBox="0 0 220 200" fill="none">
          <path d="M96 0 L96 96 L124 96 L124 0 Z" fill="#F4F6F9" />
          <path d="M96 0 L96 96 L104 96 L104 0 Z" fill="#E2E6EC" />
          <path d="M124 0 L124 96 L116 96 L116 0 Z" fill="#DFE4EA" />
          <rect x="97" y="34" width="26" height="7" fill="#C9CFD8" />
          <rect x="106" y="92" width="8" height="18" rx="2" fill="#B9BFC8" />
          <rect x="100" y="108" width="20" height="14" rx="3" fill="#C6CCD4" />
          <rect x="96" y="118" width="28" height="6" rx="2" fill="#9AA1AA" />
        </svg>
        <div className="lanyard-card">
          <b>
            WEB
            <br />
            DEVELOPER
          </b>
          <dl>
            <dt>Name</dt>
            <dd>Mystrey</dd>
            <dt>Focus</dt>
            <dd>Websites</dd>
            <dt>Based</dt>
            <dd>Lagos</dd>
            <dt>Reply</dt>
            <dd>Within a day</dd>
          </dl>
        </div>
      </div>
    </div>
  );
}
