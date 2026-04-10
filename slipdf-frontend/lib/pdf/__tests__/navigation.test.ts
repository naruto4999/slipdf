import { describe, it, expect } from 'vitest';
import { nextPage, previousPage, setCurrentPage } from '../navigation';

describe('navigation logic', () => {
  it('should move to next page but not exceed total', () => {
    expect(nextPage(1, 10)).toBe(2);
    expect(nextPage(9, 10)).toBe(10);
    expect(nextPage(10, 10)).toBe(10);
  });

  it('should move to previous page but not go below 1', () => {
    expect(previousPage(1)).toBe(1);
    expect(previousPage(2)).toBe(1);
    expect(previousPage(10)).toBe(9);
  });

  it('should set current page within valid range', () => {
    expect(setCurrentPage(5, 10)).toBe(5);
    expect(setCurrentPage(0, 10)).toBe(1);
    expect(setCurrentPage(11, 10)).toBe(10);
  });
});
