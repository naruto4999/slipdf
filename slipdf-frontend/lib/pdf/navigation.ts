/**
 * Navigation logic for the PDF viewer.
 * All functions are pure and return the new page number,
 * or the current page number if the move is invalid.
 */

/**
 * Moves to the next page, clamped to the page count.
 */
export function nextPage(current: number, total: number): number {
  if (current >= total) return total;
  return current + 1;
}

/**
 * Moves to the previous page, clamped to 1.
 */
export function previousPage(current: number): number {
  if (current <= 1) return 1;
  return current - 1;
}

/**
 * Moves to a specific page number, clamped to valid range.
 */
export function setCurrentPage(target: number, total: number): number {
  if (target < 1) return 1;
  if (target > total) return total;
  return target;
}
