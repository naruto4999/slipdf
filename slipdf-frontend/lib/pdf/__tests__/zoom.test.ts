import { describe, it, expect } from 'vitest';
import { zoomIn, zoomOut, setZoom, ZOOM_PRESETS, MIN_ZOOM, MAX_ZOOM } from '../zoom';

describe('zoom logic', () => {
  it('should increase zoom following presets', () => {
    expect(zoomIn(1.0)).toBe(1.25);
    expect(zoomIn(0.5)).toBe(0.75);
  });

  it('should decrease zoom following presets', () => {
    expect(zoomOut(1.0)).toBe(0.75);
    expect(zoomOut(1.25)).toBe(1.0);
  });

  it('should not exceed max zoom', () => {
    expect(zoomIn(MAX_ZOOM)).toBe(MAX_ZOOM);
  });

  it('should not go below min zoom', () => {
    expect(zoomOut(MIN_ZOOM)).toBe(MIN_ZOOM);
  });

  it('should clamp zoom within allowed range', () => {
    expect(setZoom(0)).toBe(MIN_ZOOM);
    expect(setZoom(10)).toBe(MAX_ZOOM);
    expect(setZoom(1.5)).toBe(1.5);
  });
});
