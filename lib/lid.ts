import type { Pt } from "./homography";

export const FRAME_W = 1440;
export const FRAME_H = 960;

/**
 * The laptop lid quad, measured in frame units (1440 x 960).
 * These numbers belong to the photo currently in public/hero/plate.png.
 * After you swap in a new photo, run the site with ?debug=1 and drag the four
 * handles until the outline sits on the lid, then paste the new values here.
 */
export const LID_QUAD: [Pt, Pt, Pt, Pt] = [
  { x: 908, y: 547 }, // top left
  { x: 1169, y: 526 }, // top right
  { x: 1114, y: 738 }, // bottom right
  { x: 854, y: 781 }, // bottom left
];

export const LID_ASPECT = 1.6;

/** The lid quad in viewport pixels for a given frame transform. */
export function lidQuadOnScreen(
  quad: [Pt, Pt, Pt, Pt],
  transform: { x: number; y: number; s: number },
): [Pt, Pt, Pt, Pt] {
  return quad.map((p) => ({
    x: p.x * transform.s + transform.x,
    y: p.y * transform.s + transform.y,
  })) as [Pt, Pt, Pt, Pt];
}

/** A centred rectangle, square to the camera, that the lid quad is mapped onto. */
export function lidTargetRect(vw: number, vh: number): { x: number; y: number; w: number; h: number } {
  const w = Math.min(vw * 0.78, 1100);
  const h = Math.min(w / LID_ASPECT, vh * 0.78);
  return { x: (vw - w) / 2, y: (vh - h) / 2, w, h };
}

export function quadToBox(quad: [Pt, Pt, Pt, Pt]) {
  const xs = quad.map((p) => p.x);
  const ys = quad.map((p) => p.y);
  const left = Math.min(...xs);
  const right = Math.max(...xs);
  const top = Math.min(...ys);
  const bottom = Math.max(...ys);
  return { left, top, width: right - left, height: bottom - top };
}

export function quadCenter(quad: [Pt, Pt, Pt, Pt]): Pt {
  const box = quadToBox(quad);
  return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
}
