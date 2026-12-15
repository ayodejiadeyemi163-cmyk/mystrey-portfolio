"use client";

import Image from "next/image";
import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import Lanyard from "./Lanyard";
import LidDebug from "./LidDebug";
import Scribble from "./Scribble";

type Transform = { x: number; y: number; s: number };

const MAN_X = 720;
const FRAME_W = 1440;
const FRAME_H = 960;

function fitTransform(): Transform {
  const W = window.innerWidth;
  const H = window.innerHeight;
  if (W > 820) {
    const s = Math.max(W / FRAME_W, H / FRAME_H);
    return { s, x: (W - FRAME_W * s) / 2, y: 0 };
  }
  const s = Math.min((W - 24) / 800, (0.75 * H) / FRAME_H);
  return { s, x: W / 2 - MAN_X * s, y: H - FRAME_H * s };
}

export function Wordmark({ mobile = false }: { mobile?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);

  const fit = useCallback(() => {
    const node = ref.current;
    if (!node) return;
    const spans = Array.from(node.querySelectorAll("span")) as HTMLElement[];
    if (!spans.length) return;
    node.style.fontSize = "100px";
    const total = spans.reduce((sum, span) => sum + span.getBoundingClientRect().width, 0);
    if (total <= 0) return;
    const target = node.clientWidth * (mobile ? 0.9 : 0.995);
    node.style.fontSize = `${Math.max(24, Math.min(252, (100 * target) / total))}px`;
  }, [mobile]);

  useEffect(() => {
    fit();
    const observer = new ResizeObserver(fit);
    if (ref.current) observer.observe(ref.current);
    document.fonts?.ready.then(fit).catch(() => undefined);
    const timer = window.setTimeout(fit, 1200);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, [fit]);

  return (
    <div ref={ref} className={`${mobile ? "wm-mobile" : "wm"} pre`} aria-hidden="true">
      {"MYSTREY".split("").map((letter, index) => (
        <span key={index} data-letter={letter}>
          {letter}
        </span>
      ))}
    </div>
  );
}

export default function Frame({
  transformRef,
  pausedRef,
  frameRef,
  lidRef,
  onPlateSized,
}: {
  transformRef: React.MutableRefObject<Transform>;
  pausedRef: React.MutableRefObject<boolean>;
  frameRef: React.RefObject<HTMLDivElement | null>;
  lidRef: React.RefObject<HTMLDivElement | null>;
  onPlateSized?: () => void;
}) {
  const plateRef = useRef<HTMLDivElement>(null);
  const cutoutRef = useRef<HTMLDivElement>(null);
  const wmRef = useRef<HTMLDivElement>(null);
  const scriptRef = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const running = useRef(true);

  const apply = useCallback(() => {
    const t = fitTransform();
    transformRef.current = t;
    if (frameRef.current) {
      frameRef.current.style.transform = `translate3d(${t.x}px,${t.y}px,0) scale(${t.s})`;
    }
  }, [frameRef, transformRef]);

  useLayoutEffect(() => {
    apply();
    const onResize = () => apply();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [apply]);

  useEffect(() => {
    const img = new window.Image();
    img.src = "/hero/plate.png";
    const sample = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = 96;
        canvas.height = 64;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, 96, 64);
        const read = (sx: number, sy: number) => {
          const data = ctx.getImageData(sx, sy, 24, 24).data;
          let r = 0;
          let g = 0;
          let b = 0;
          for (let i = 0; i < data.length; i += 4) {
            r += data[i];
            g += data[i + 1];
            b += data[i + 2];
          }
          const count = data.length / 4;
          return [r / count, g / count, b / count];
        };
        const left = read(0, 0);
        const right = read(72, 0);
        const mix = [0, 1, 2].map((i) => Math.round((left[i] + right[i]) / 2));
        document.documentElement.style.setProperty("--wall", `rgb(${mix[0]},${mix[1]},${mix[2]})`);
      } catch {
        // Canvas blocked. The CSS fallback wall colour stays.
      }
      onPlateSized?.();
    };
    if (img.complete) sample();
    else img.onload = sample;
  }, [onPlateSized]);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(hover: none)").matches;
    if (reduced || coarse) return;

    const onMove = (event: PointerEvent) => {
      const nx = event.clientX / window.innerWidth - 0.5;
      const ny = event.clientY / window.innerHeight - 0.5;
      pointer.current.tx = nx;
      pointer.current.ty = ny;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(50, now - last);
      last = now;
      if (pausedRef.current || document.hidden) return;
      const p = pointer.current;
      const ease = 1 - Math.exp((-6 * dt) / 1000);
      p.x += (p.tx - p.x) * ease;
      p.y += (p.ty - p.y) * ease;
      const photo = `translate3d(${p.x * -6}px,${p.y * -4}px,0)`;
      if (plateRef.current) plateRef.current.style.transform = photo;
      if (cutoutRef.current) cutoutRef.current.style.transform = photo;
      if (lidRef.current) lidRef.current.style.transform = photo;
      if (wmRef.current) wmRef.current.style.transform = `translate3d(${p.x * 10}px,${p.y * 6}px,0)`;
      if (scriptRef.current) scriptRef.current.style.transform = `translate3d(${p.x * 8}px,${p.y * 5}px,0) rotate(-8deg)`;
    };
    raf = requestAnimationFrame(loop);

    const onVisibility = () => {
      running.current = !document.hidden;
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [lidRef, pausedRef]);

  return (
    <div className="frame" ref={frameRef as React.RefObject<HTMLDivElement>} aria-hidden="true">
      <div className="stage-light" />
      <div className="plate" ref={plateRef}>
        <Image
          src="/hero/plate.png"
          alt="Mystrey, web developer, holding a laptop"
          width={1440}
          height={960}
          priority
          quality={78}
          sizes="100vw"
        />
      </div>
      <div ref={wmRef} style={{ position: "absolute", inset: 0, zIndex: 3 }}>
        <Wordmark />
      </div>
      <div className="cutout" ref={cutoutRef}>
        <Image
          src="/hero/cutout.png"
          alt=""
          width={1440}
          height={960}
          priority
          quality={78}
          sizes="100vw"
        />
      </div>
      <div className="lid" ref={lidRef as React.RefObject<HTMLDivElement>}>
        <Image
          src="/hero/cutout.png"
          alt=""
          width={1440}
          height={960}
          quality={78}
          sizes="100vw"
          aria-hidden="true"
        />
      </div>
      <div ref={scriptRef} className="script pre">
        web developer
      </div>
      <Lanyard />
      <Scribble />
      <LidDebug />
    </div>
  );
}
