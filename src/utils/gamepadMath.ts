export type FocusDirection = 'up' | 'down' | 'left' | 'right';

export interface SpatialRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

export interface DpadAxisState {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
}

/**
 * Decodes D-Pad directions exposed through analog axes on non-standard
 * PC / Linux / Windows Xbox controller drivers:
 * - axes[6] / axes[7]: X / Y digital hat axes
 * - axes[9]: DirectInput / Linux POV hat value (-1 = Up, ~-0.43 = Right, ~0.14 = Down, ~0.71 = Left, >1.2 = neutral)
 */
export function decodeDpadFromAxes(axes: readonly number[], mapping: string): DpadAxisState {
  const out: DpadAxisState = { up: false, down: false, left: false, right: false };
  if (mapping === 'standard' && axes.length <= 4) return out;

  // Common Xbox / Linux xpad / evdev mapping: axes[6] = D-Pad X, axes[7] = D-Pad Y
  if (axes.length >= 8 && mapping !== 'standard') {
    const dx = axes[6] ?? 0;
    const dy = axes[7] ?? 0;
    if (dx < -0.5) out.left = true;
    else if (dx > 0.5) out.right = true;
    if (dy < -0.5) out.up = true;
    else if (dy > 0.5) out.down = true;
  }

  // DirectInput / Windows POV Hat on axes[9] (typical range -1.0 .. 1.0, neutral ~= 3.285 or > 1.2)
  if (axes.length >= 10) {
    const pov = axes[9];
    if (Number.isFinite(pov) && pov >= -1.05 && pov <= 1.05) {
      if (pov < -0.8 || pov > 0.85) out.up = true;
      if (pov > -0.65 && pov < 0.05) out.right = true;
      if (pov > -0.15 && pov < 0.45) out.down = true;
      if (pov > 0.35 && pov < 0.95) out.left = true;
    }
  }

  return out;
}

/**
 * Pure 2D spatial focus chooser so D-Pad / Left Stick navigates across
 * ANY button, link, tab, tile, card, drawer item, or input cleanly.
 */
export function chooseNextSpatialCandidate(
  current: SpatialRect,
  candidates: readonly SpatialRect[],
  direction: FocusDirection,
  currentIndex = -1,
): number {
  if (candidates.length === 0) return -1;

  const cx = (current.left + current.right) / 2;
  const cy = (current.top + current.bottom) / 2;

  let bestIndex = -1;
  let bestScore = Number.POSITIVE_INFINITY;

  for (let i = 0; i < candidates.length; i++) {
    if (i === currentIndex) continue;
    const r = candidates[i];
    const tx = (r.left + r.right) / 2;
    const ty = (r.top + r.bottom) / 2;
    const dx = tx - cx;
    const dy = ty - cy;

    let primary = 0;
    let secondary = 0;
    let aligned = false;

    if (direction === 'right') {
      if (dx <= 4) continue;
      primary = dx;
      secondary = Math.abs(dy);
      aligned = r.top < current.bottom && r.bottom > current.top;
    } else if (direction === 'left') {
      if (dx >= -4) continue;
      primary = -dx;
      secondary = Math.abs(dy);
      aligned = r.top < current.bottom && r.bottom > current.top;
    } else if (direction === 'down') {
      if (dy <= 4) continue;
      primary = dy;
      secondary = Math.abs(dx);
      aligned = r.left < current.right && r.right > current.left;
    } else {
      if (dy >= -4) continue;
      primary = -dy;
      secondary = Math.abs(dx);
      aligned = r.left < current.right && r.right > current.left;
    }

    // Strongly reward items aligned in the same row/column so grid navigation feels crisp
    const weight = aligned ? 1.15 : 2.85;
    const score = primary + secondary * weight;
    if (score < bestScore) {
      bestScore = score;
      bestIndex = i;
    }
  }

  return bestIndex;
}
