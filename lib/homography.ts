export type Pt = { x: number; y: number };

/**
 * Solve the homography that maps four source points to four destination points.
 * Returns h0..h7 (h8 is fixed at 1), or null when the system is singular.
 *
 * dstX = (h0*x + h1*y + h2) / (h6*x + h7*y + 1)
 * dstY = (h3*x + h4*y + h5) / (h6*x + h7*y + 1)
 */
export function homography(src: Pt[], dst: Pt[]): number[] | null {
  if (src.length !== 4 || dst.length !== 4) return null;

  const A: number[][] = [];
  const b: number[] = [];

  for (let i = 0; i < 4; i++) {
    const { x, y } = src[i];
    const { x: u, y: v } = dst[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]);
    b.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]);
    b.push(v);
  }

  // Gaussian elimination with partial pivoting.
  const n = 8;
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(A[row][col]) > Math.abs(A[pivot][col])) pivot = row;
    }
    if (Math.abs(A[pivot][col]) < 1e-12) return null;
    if (pivot !== col) {
      const tmpRow = A[pivot];
      A[pivot] = A[col];
      A[col] = tmpRow;
      const tmpB = b[pivot];
      b[pivot] = b[col];
      b[col] = tmpB;
    }
    for (let row = col + 1; row < n; row++) {
      const factor = A[row][col] / A[col][col];
      if (factor === 0) continue;
      for (let k = col; k < n; k++) A[row][k] -= factor * A[col][k];
      b[row] -= factor * b[col];
    }
  }

  const h = new Array(n).fill(0);
  for (let row = n - 1; row >= 0; row--) {
    let sum = b[row];
    for (let k = row + 1; k < n; k++) sum -= A[row][k] * h[k];
    h[row] = sum / A[row][row];
  }

  if (h.some((value) => !Number.isFinite(value))) return null;
  return h;
}

/** CSS matrix3d string for a solved homography (maps points in the element's own space). */
export function homographyToMatrix3d(h: number[]): string {
  const [h0, h1, h2, h3, h4, h5, h6, h7] = h;
  return `matrix3d(${h0},${h3},0,${h6}, ${h1},${h4},0,${h7}, 0,0,1,0, ${h2},${h5},0,1)`;
}
