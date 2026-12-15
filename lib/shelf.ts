/**
 * Shelf geometry. Pure maths, no DOM.
 *
 * r  = book position on the shelf, in book widths, relative to the centre.
 * u  = arc length position used for the perspective falloff.
 * F  = arc length of r when the covers swing open near the centre.
 */

export const COPIES = 3;

export function smoothstep(t: number): number {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
}

export function wrapCentered(value: number, count: number): number {
  const half = count / 2;
  let r = ((value % count) + count) % count;
  if (r >= half) r -= count;
  return r;
}

export function rel(v: number, s: number, count = 36): number {
  return wrapCentered(v - s, count);
}

export function bendIntegral(r: number): number {
  if (Math.abs(r) >= 1) return Math.sign(r) * 0.5;
  return (r + Math.sin(Math.PI * r) / Math.PI) / 2;
}

export function arcLength(r: number, ws: number, gap: number, d: number): number {
  return r * (ws + gap) + (d - ws + 1.4 * gap) * bendIntegral(r);
}

export function screenScale(u: number, U: number): number {
  return 1 / (1 + Math.pow(Math.abs(u) / U, 1.6));
}

export type Geometry = {
  H: number;
  ws: number;
  d: number;
  gap: number;
  U: number;
  P: number;
  F: (r: number) => number;
  xsc: (u: number) => number;
  scl: (u: number) => number;
};

/** Cumulative table of the screen-space x for |u|, integrated in 2px steps. */
export function buildArcTable(U: number) {
  const step = 2;
  const max = U * 3;
  const table = new Float64Array(Math.ceil(max / step) + 2);
  let acc = 0;
  table[0] = 0;
  for (let i = 1; i < table.length; i++) {
    const u = i * step;
    acc += (screenScale(u, U) + screenScale(u - step, U)) * step;
    table[i] = acc;
  }
  return { table, step };
}

export function makeGeometry(H: number, narrow: boolean): Geometry {
  const ws = (H * 142) / 840;
  const d = (H * 474) / 900;
  const gap = H * 0.035;
  const U = H * (narrow ? 1.05 : 1.3);
  const P = 1400;
  const arc = buildArcTable(U);

  const xsc = (u: number) => {
    const a = Math.abs(u);
    if (a < 1e-6) return 0;
    const pos = a / arc.step;
    const i = Math.min(arc.table.length - 2, Math.floor(pos));
    const frac = pos - i;
    const value = arc.table[i] + (arc.table[i + 1] - arc.table[i]) * frac;
    return Math.sign(u) * value;
  };

  return {
    H,
    ws,
    d,
    gap,
    U,
    P,
    F: (r: number) => arcLength(r, ws, gap, d),
    xsc,
    scl: (u: number) => screenScale(u, U),
  };
}

/** Per book transform for the current shelf position, tilt and hover lift. */
export function bookTransform(
  geo: Geometry,
  v: number,
  s: number,
  opts: { centreIndex: number; tiltX: number; tiltY: number; lift: number; breathe?: number },
) {
  const { H, U, P } = geo;
  const r = rel(v, s);
  const o = smoothstep(Math.max(0, 1 - Math.abs(r)));
  const u = geo.F(r);
  const hidden = Math.abs(u) > U * 1.95;
  const sc = geo.scl(u);
  const k = 1 / sc;
  const breathe = opts.breathe ?? 0;
  const z = P * (1 - k) + o * H * 0.1;
  const x = geo.xsc(u) * k;
  const y =
    (H * 0.5 * (1 - sc) * 0.42 + o * H * 0.012 - opts.lift * H * 0.05 + breathe) * k;
  const rotateY =
    -Math.sign(u) * Math.min(1, Math.abs(u) / U) * 26 * (1 - o) + 90 * o + opts.tiltY * o;
  const rotateX = opts.tiltX * o;
  const spineShade = Math.min(0.6, o * 0.55 + (1 - sc) * 0.32);
  const coverShade = (1 - o) * 0.82;
  return { r, o, u, hidden, sc, k, x, y, z, rotateY, rotateX, spineShade, coverShade };
}
