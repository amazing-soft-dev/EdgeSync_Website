/**
 * Dimmed words start at this opacity. The audit measured 0.3, but dimmed text stays on screen,
 * and 0.3 leaves the statement under the 3:1 contrast WCAG requires for large text. 0.5 keeps
 * about 3.6:1 on the light band and 5:1 in dark mode.
 */
export const DIM = 0.5;

/**
 * Opacity of one word in the statement reveal. A word is fully lit once its line's top reaches
 * the middle of the viewport. Each line brightens over the last line-height of scrolling before
 * that, left words first, so the statement fills in line by line, left to right, and the next
 * line is still dim when the one above it is fully lit.
 * `across` is the word's horizontal position in its block, from 0 (left edge) to 1 (right edge).
 */
export function wordOpacity(
  top: number,
  across: number,
  viewportHeight: number,
  lineHeight: number,
): number {
  const lit = viewportHeight * 0.5;
  const start = lit + lineHeight * (1 - 0.5 * Math.min(Math.max(across, 0), 1));
  const t = Math.min(Math.max((start - top) / (start - lit), 0), 1);
  return Math.round((DIM + (1 - DIM) * t) * 1000) / 1000;
}
