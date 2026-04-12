import { describe, it, expect, vi, beforeEach } from 'vitest';
import { loadPdf, renderPageToCanvas } from '../rendering';

// Mocking pdfjs-dist
vi.mock('pdfjs-dist', () => ({
  getDocument: vi.fn(() => ({
    promise: Promise.resolve({ numPages: 10 }),
  })),
  version: 'mock-version',
  GlobalWorkerOptions: {
    workerSrc: '',
  },
}));

describe('rendering logic', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Simulate browser window
    vi.stubGlobal('window', {});
  });

  it('should attempt to load a PDF from a File object', async () => {
    const mockFile = {
      arrayBuffer: vi.fn().mockResolvedValue(new ArrayBuffer(8)),
    } as unknown as File;

    const pdf = await loadPdf(mockFile);
    
    expect(mockFile.arrayBuffer).toHaveBeenCalled();
    expect(pdf.numPages).toBe(10);
  });

  it('should handle rendering to canvas', async () => {
    const mockPage = {
      getViewport: vi.fn(() => ({ width: 100, height: 200 })),
      render: vi.fn(() => ({ promise: Promise.resolve() })),
    };
    const mockPdf = {
      getPage: vi.fn(() => Promise.resolve(mockPage)),
    };
    const mockContext = {
      // Add any context methods needed
    };
    const mockCanvas = {
      getContext: vi.fn(() => mockContext),
      width: 0,
      height: 0,
    } as unknown as HTMLCanvasElement;

    await renderPageToCanvas(mockPdf, 1, mockCanvas, 1.5);

    expect(mockPdf.getPage).toHaveBeenCalledWith(1);
    expect(mockPage.getViewport).toHaveBeenCalledWith({ scale: 1.5 });
    expect(mockCanvas.width).toBe(100);
    expect(mockCanvas.height).toBe(200);
    expect(mockPage.render).toHaveBeenCalled();
  });

  it('should throw if called in a non-browser environment', async () => {
    vi.stubGlobal('window', undefined);
    const mockFile = {} as File;
    
    await expect(loadPdf(mockFile)).rejects.toThrow('PDF.js can only be loaded in a browser environment');
  });
});
