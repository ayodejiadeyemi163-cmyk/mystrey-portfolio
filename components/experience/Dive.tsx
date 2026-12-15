"use client";

import { forwardRef, useImperativeHandle, useRef } from "react";
import { homography, homographyToMatrix3d, type Pt } from "@/lib/homography";
import { FRAME_H, FRAME_W, LID_QUAD } from "@/lib/lid";

export type DiveHandle = {
  enter: (onShelfShown: () => void) => Promise<void>;
  exit: (onHeroShown: () => void) => Promise<void>;
};

type Props = {
  transformRef: React.MutableRefObject<{ x: number; y: number; s: number }>;
  frameRef: React.RefObject<HTMLDivElement | null>;
};

const reduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

const clipFor = (quad: Pt[]) => `polygon(${quad.map((p) => `${p.x}px ${p.y}px`).join(", ")})`;

export default forwardRef<DiveHandle, Props>(function Dive({ transformRef, frameRef }, ref) {
  const rootRef = useRef<HTMLDivElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const dimRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const flipRef = useRef<HTMLDivElement>(null);
  const expandRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);

  const reset = () => {
    if (rootRef.current) {
      rootRef.current.style.opacity = "1";
      rootRef.current.style.display = "none";
    }
    if (photoRef.current) {
      photoRef.current.style.opacity = "1";
      photoRef.current.style.transform = "";
    }
    if (dimRef.current) dimRef.current.style.opacity = "0";
    if (cardRef.current) {
      cardRef.current.style.opacity = "0";
      cardRef.current.style.transform = "";
    }
    if (flipRef.current) flipRef.current.style.transform = "rotateY(0deg)";
    if (expandRef.current) expandRef.current.style.opacity = "0";
    if (flashRef.current) flashRef.current.style.opacity = "0";
  };

  useImperativeHandle(ref, () => ({
    async enter(onShelfShown) {
      const frame = frameRef.current;
      const root = rootRef.current;
      const photo = photoRef.current;
      const card = cardRef.current;
      const flip = flipRef.current;
      const expand = expandRef.current;
      if (!frame || !root || !photo || !card || !flip || !expand) {
        onShelfShown();
        return;
      }
      if (reduced()) {
        onShelfShown();
        return;
      }

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const t = transformRef.current;
      const onScreen = LID_QUAD.map((p) => ({ x: p.x * t.s + t.x, y: p.y * t.s + t.y }));
      const w = Math.min(vw * 0.78, 1100);
      const h = Math.min(w / 1.6, vh * 0.78);
      const rect = { x: (vw - w) / 2, y: (vh - h) / 2, w, h };
      const dst: Pt[] = [
        { x: rect.x, y: rect.y },
        { x: rect.x + rect.w, y: rect.y },
        { x: rect.x + rect.w, y: rect.y + rect.h },
        { x: rect.x, y: rect.y + rect.h },
      ];

      const start = homography(LID_QUAD, onScreen);
      const end = homography(LID_QUAD, dst);

      root.style.display = "block";
      root.style.opacity = "1";
      photo.style.clipPath = clipFor(LID_QUAD);
      photo.style.transform = start ? homographyToMatrix3d(start) : "";
      photo.style.opacity = "1";
      if (flashRef.current) flashRef.current.style.opacity = "0";
      if (expandRef.current) expandRef.current.style.opacity = "0";

      card.style.left = `${rect.x}px`;
      card.style.top = `${rect.y}px`;
      card.style.width = `${rect.w}px`;
      card.style.height = `${rect.h}px`;
      card.style.opacity = "0";
      flip.style.transform = "rotateY(0deg)";

      // 1. anticipation + 2. push in
      const cx = 717 * t.s + t.x;
      const cy = 686 * t.s + t.y;
      const s2 = t.s * 1.25;
      const fromTransform = `translate3d(${t.x}px,${t.y}px,0) scale(${t.s})`;
      const toTransform = `translate3d(${cx - 717 * s2}px,${cy - 686 * s2}px,0) scale(${s2})`;

      frame.animate(
        [
          { transform: fromTransform, filter: "blur(0px)" },
          { transform: toTransform, filter: "blur(10px)" },
        ],
        { duration: 1100, delay: 250, easing: "cubic-bezier(.65,0,.35,1)", fill: "both" },
      );

      if (dimRef.current) {
        dimRef.current.animate([{ opacity: 0 }, { opacity: 0.94 }], {
          duration: 1100,
          delay: 250,
          easing: "ease-in",
          fill: "both",
        });
      }

      if (end) {
        photo.animate(
          [
            { transform: start ? homographyToMatrix3d(start) : "none" },
            { transform: homographyToMatrix3d(end) },
          ],
          { duration: 1100, delay: 250, easing: "cubic-bezier(.65,0,.35,1)", fill: "both" },
        );
      }

      card.animate([{ opacity: 0, transform: "scale(.96)" }, { opacity: 1, transform: "scale(1)" }], {
        duration: 420,
        delay: 700,
        easing: "ease-out",
        fill: "both",
      });

      photo.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 320,
        delay: 950,
        easing: "ease",
        fill: "both",
      });

      // 3. flip
      await wait(1350);
      flip.animate(
        [
          { transform: "rotateY(0deg)" },
          { transform: "rotateY(186deg)", offset: 0.82 },
          { transform: "rotateY(180deg)" },
        ],
        { duration: 600, easing: "cubic-bezier(.4,0,.2,1)", fill: "both" },
      );
      if (flashRef.current) {
        flashRef.current.animate(
          [
            { opacity: 0, transform: "translateX(0)" },
            { opacity: 0.85, transform: "translateX(-6px)", offset: 0.3 },
            { opacity: 0.45, transform: "translateX(5px)", offset: 0.55 },
            { opacity: 0, transform: "translateX(0)" },
          ],
          { duration: 380, delay: 260, easing: "ease-out", fill: "both" },
        );
      }

      // 4. expand
      await wait(640);
      const box = card.getBoundingClientRect();
      expand.style.opacity = "1";
      expand.style.clipPath = `inset(${box.top}px ${Math.max(0, vw - box.right)}px ${Math.max(
        0,
        vh - box.bottom,
      )}px ${Math.max(0, box.left)}px)`;
      expand.animate(
        [
          {
            clipPath: `inset(${box.top}px ${Math.max(0, vw - box.right)}px ${Math.max(
              0,
              vh - box.bottom,
            )}px ${Math.max(0, box.left)}px)`,
          },
          { clipPath: "inset(0px 0px 0px 0px)" },
        ],
        { duration: 500, easing: "cubic-bezier(.65,0,.35,1)", fill: "both" },
      );

      await wait(300);
      onShelfShown();

      await wait(320);
      root.style.opacity = "0";
      await wait(320);
      reset();
      frame.getAnimations().forEach((animation) => animation.cancel());
      frame.style.transform = fromTransform;
      if (dimRef.current) dimRef.current.getAnimations().forEach((animation) => animation.cancel());
    },

    async exit(onHeroShown) {
      const frame = frameRef.current;
      const root = rootRef.current;
      const photo = photoRef.current;
      const card = cardRef.current;
      const flip = flipRef.current;
      const expand = expandRef.current;
      if (!frame || !root || !photo || !card || !flip || !expand) {
        onHeroShown();
        return;
      }
      if (reduced()) {
        onHeroShown();
        return;
      }

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const t = transformRef.current;
      const onScreen = LID_QUAD.map((p) => ({ x: p.x * t.s + t.x, y: p.y * t.s + t.y }));
      const w = Math.min(vw * 0.78, 1100);
      const h = Math.min(w / 1.6, vh * 0.78);
      const rect = { x: (vw - w) / 2, y: (vh - h) / 2, w, h };
      const dst: Pt[] = [
        { x: rect.x, y: rect.y },
        { x: rect.x + rect.w, y: rect.y },
        { x: rect.x + rect.w, y: rect.y + rect.h },
        { x: rect.x, y: rect.y + rect.h },
      ];
      const start = homography(LID_QUAD, onScreen);
      const end = homography(LID_QUAD, dst);

      root.style.display = "block";
      root.style.opacity = "1";
      if (dimRef.current) dimRef.current.style.opacity = "0.94";
      card.style.left = `${rect.x}px`;
      card.style.top = `${rect.y}px`;
      card.style.width = `${rect.w}px`;
      card.style.height = `${rect.h}px`;
      card.style.opacity = "1";
      photo.style.opacity = "0";

      const box = card.getBoundingClientRect();
      const inset = `inset(${box.top}px ${Math.max(0, vw - box.right)}px ${Math.max(
        0,
        vh - box.bottom,
      )}px ${Math.max(0, box.left)}px)`;
      expand.style.opacity = "1";
      expand.animate([{ clipPath: "inset(0px 0px 0px 0px)" }, { clipPath: inset }], {
        duration: 420,
        easing: "cubic-bezier(.65,0,.35,1)",
        fill: "both",
      });

      await wait(420);
      flip.animate([{ transform: "rotateY(180deg)" }, { transform: "rotateY(0deg)" }], {
        duration: 480,
        easing: "cubic-bezier(.4,0,.2,1)",
        fill: "both",
      });

      await wait(300);
      photo.style.opacity = "1";
      photo.style.clipPath = clipFor(LID_QUAD);
      if (start) photo.style.transform = homographyToMatrix3d(start);
      photo.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 260,
        easing: "ease",
        fill: "both",
      });
      card.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 260,
        easing: "ease",
        fill: "both",
      });

      const fromTransform = `translate3d(${t.x}px,${t.y}px,0) scale(${t.s})`;
      frame.animate([{ transform: fromTransform, filter: "blur(10px)" }, { transform: fromTransform, filter: "blur(0px)" }], {
        duration: 600,
        easing: "cubic-bezier(.65,0,.35,1)",
        fill: "both",
      });
      if (dimRef.current) {
        dimRef.current.animate([{ opacity: 0.94 }, { opacity: 0 }], {
          duration: 600,
          easing: "ease-out",
          fill: "both",
        });
      }

      await wait(250);
      onHeroShown();

      await wait(400);
      root.style.opacity = "0";
      await wait(250);
      reset();
      card.getAnimations().forEach((animation) => animation.cancel());
      frame.getAnimations().forEach((animation) => animation.cancel());
      frame.style.transform = fromTransform;
    },
  }));

  return (
    <div className="dive" ref={rootRef} aria-hidden="true" style={{ display: "none", perspective: "1600px" }}>
      <div className="dive-dim" ref={dimRef} />
      <div className="dive-photo" ref={photoRef}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/hero/cutout.png" alt="" />
      </div>
      <div className="dive-card" ref={cardRef}>
        <div className="dive-flip" ref={flipRef}>
          <div className="dive-face silver" />
          <div className="dive-face screen">
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: "50%",
                background: "rgba(255,255,255,.28)",
                position: "absolute",
                top: 6,
                left: "50%",
                translate: "-50% 0",
              }}
            />
          </div>
        </div>
      </div>
      <div className="dive-expand" ref={expandRef} />
      <div className="dive-screen-flash" ref={flashRef} />
    </div>
  );
});
