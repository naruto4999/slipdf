import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

/**
 * Smoke tests for the viewer components to ensure compliance with the 
 * requirements when a full browser environment is not available.
 */
describe('Viewer Smoke Tests (Code Compliance)', () => {
  const viewerShellPath = path.resolve(__dirname, '../components/viewer/viewer-shell.tsx');
  const thumbnailRailPath = path.resolve(__dirname, '../components/viewer/thumbnail-rail.tsx');
  const pageToolbarPath = path.resolve(__dirname, '../components/viewer/page-toolbar.tsx');

  it('VIEW-03: ThumbnailRail should have page context and navigation actions', () => {
    const content = fs.readFileSync(thumbnailRailPath, 'utf8');
    
    // Should render a button for each page
    expect(content).toContain('onClick={() => onPageChange(page.id)}');
    // Should have correct ARIA labels for accessibility
    expect(content).toContain('aria-label={`Go to page ${pageNumber}`}');
    expect(content).toContain('aria-current={isActive ? "page" : undefined}');
  });

  it('VIEW-05: ViewerShell should have responsive rules for phone layout', () => {
    const content = fs.readFileSync(viewerShellPath, 'utf8');
    
    // Should hide ThumbnailRail on mobile (md breakpoint)
    // Looking for the specific Tailwind class used in the implementation
    expect(content).toContain('className="hidden md:flex"');
    
    // Should have mobile-friendly status bar or shell
    expect(content).toContain('className="flex-1 overflow-auto p-4 md:p-8 bg-muted/30"');
  });

  it('02-UI-SPEC: Controls should maintain 44px hit-area rule (h-11/w-11)', () => {
    const toolbarContent = fs.readFileSync(pageToolbarPath, 'utf8');
    
    // Check for h-11/w-11 classes (44px) on interactive buttons
    expect(toolbarContent).toContain('h-11 w-11');
  });

  it('02-UI-SPEC: Controls should have aria-label for accessibility', () => {
    const toolbarContent = fs.readFileSync(pageToolbarPath, 'utf8');
    
    expect(toolbarContent).toContain('aria-label="Previous Page"');
    expect(toolbarContent).toContain('aria-label="Next Page"');
    expect(toolbarContent).toContain('aria-label="Zoom Out"');
    expect(toolbarContent).toContain('aria-label="Zoom In"');
  });
});
