/**
 * Zoom logic for the PDF viewer.
 */

export const ZOOM_PRESETS = [0.25, 0.5, 0.75, 1.0, 1.25, 1.5, 2.0, 3.0, 4.0, 5.0];
export const DEFAULT_ZOOM = 1.0;
export const MIN_ZOOM = 0.25;
export const MAX_ZOOM = 5.0;

/**
 * Increases zoom to the next preset or by 0.25 if beyond presets.
 */
export function zoomIn(current: number): number {
  const next = ZOOM_PRESETS.find(p => p > current);
  if (next) return next;
  
  const incremented = current + 0.25;
  return incremented > MAX_ZOOM ? MAX_ZOOM : incremented;
}

/**
 * Decreases zoom to the previous preset or by 0.25 if beyond presets.
 */
export function zoomOut(current: number): number {
  const previous = [...ZOOM_PRESETS].reverse().find(p => p < current);
  if (previous) return previous;
  
  const decremented = current - 0.25;
  return decremented < MIN_ZOOM ? MIN_ZOOM : decremented;
}

/**
 * Clamps a zoom level to allowed range.
 */
export function setZoom(target: number): number {
  if (target < MIN_ZOOM) return MIN_ZOOM;
  if (target > MAX_ZOOM) return MAX_ZOOM;
  return target;
}
