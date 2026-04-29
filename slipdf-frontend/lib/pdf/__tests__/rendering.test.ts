import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { loadPdf, renderPageToCanvas, cancelRenderForCanvas } from '../rendering';
import type { PDFDocumentProxy } from 'pdfjs-dist/types/src/display/api';

function createDeferred<T = void>() {
  let resolve!: (value: T | PromiseLike<T>) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

const mockedPdfJsModule = {
  getDocument: vi.fn(() => ({
    promise: Promise.resolve({ numPages: 10 }),
  })),
  GlobalWorkerOptions: {
    workerSrc: '',
  },
};

describe('rendering logic', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Simulate browser window
    vi.stubGlobal('window', {
      DOMMatrix: vi.fn(), // Provide DOMMatrix if needed by some builds
      __slipdfPdfJsModule: mockedPdfJsModule,
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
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
      render: vi.fn(() => ({
        promise: Promise.resolve(),
        cancel: vi.fn(),
      })),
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

    await renderPageToCanvas(mockPdf as unknown as PDFDocumentProxy, 1, mockCanvas, 1.5);

    expect(mockPdf.getPage).toHaveBeenCalledWith(1);
    expect(mockPage.getViewport).toHaveBeenCalledWith({ scale: 1.5, rotation: 0 });
    expect(mockCanvas.width).toBe(100);
    expect(mockCanvas.height).toBe(200);
    expect(mockPage.render).toHaveBeenCalled();
  });

  it('should wait for the previous canvas render to cancel before rerendering', async () => {
    const firstRenderCancelled = createDeferred<void>();
    const firstRenderSettled = createDeferred<void>();
    const firstRenderStarted = createDeferred<void>();
    const secondRenderStarted = createDeferred<void>();
    const firstRenderTask = {
      promise: firstRenderSettled.promise,
      cancel: vi.fn(() => {
        firstRenderCancelled.resolve();
        firstRenderSettled.reject({ name: 'RenderingCancelledException' });
      }),
    };
    const secondRenderTask = {
      promise: Promise.resolve(),
      cancel: vi.fn(),
    };
    const mockPage = {
      getViewport: vi.fn(() => ({ width: 100, height: 200 })),
      render: vi
        .fn()
        .mockImplementationOnce(() => {
          firstRenderStarted.resolve();
          return firstRenderTask;
        })
        .mockImplementationOnce(() => {
          secondRenderStarted.resolve();
          return secondRenderTask;
        }),
    };
    const mockPdf = {
      getPage: vi.fn(() => Promise.resolve(mockPage)),
    };
    const mockCanvas = {
      getContext: vi.fn(() => ({})),
      width: 0,
      height: 0,
    } as unknown as HTMLCanvasElement;

    const firstRender = renderPageToCanvas(
      mockPdf as unknown as PDFDocumentProxy,
      1,
      mockCanvas,
      1
    );

    await firstRenderStarted.promise;

    const secondRender = renderPageToCanvas(
      mockPdf as unknown as PDFDocumentProxy,
      1,
      mockCanvas,
      1.5
    );

    await firstRenderCancelled.promise;
    await secondRenderStarted.promise;
    await secondRender;
    await expect(firstRender).rejects.toMatchObject({
      name: 'RenderingCancelledException',
    });

    expect(firstRenderTask.cancel).toHaveBeenCalledTimes(1);
    expect(mockPage.render).toHaveBeenCalledTimes(2);
    expect(mockPage.getViewport).toHaveBeenNthCalledWith(2, { scale: 1.5, rotation: 0 });
  });

  it('should ignore stale cleanup after a new render starts', async () => {
    const firstRenderSettled = createDeferred<void>();
    const secondRenderSettled = createDeferred<void>();
    const firstRenderStarted = createDeferred<void>();
    const secondRenderStarted = createDeferred<void>();
    const firstRenderTask = {
      promise: firstRenderSettled.promise,
      cancel: vi.fn(() => {
        firstRenderSettled.reject({ name: 'RenderingCancelledException' });
      }),
    };
    const secondRenderTask = {
      promise: secondRenderSettled.promise,
      cancel: vi.fn(),
    };
    const mockPage = {
      getViewport: vi.fn(() => ({ width: 100, height: 200 })),
      render: vi
        .fn()
        .mockImplementationOnce(() => {
          firstRenderStarted.resolve();
          return firstRenderTask;
        })
        .mockImplementationOnce(() => {
          secondRenderStarted.resolve();
          return secondRenderTask;
        }),
    };
    const mockPdf = {
      getPage: vi.fn(() => Promise.resolve(mockPage)),
    };
    const mockCanvas = {
      getContext: vi.fn(() => ({})),
      width: 0,
      height: 0,
    } as unknown as HTMLCanvasElement;

    const firstRender = renderPageToCanvas(
      mockPdf as unknown as PDFDocumentProxy,
      1,
      mockCanvas,
      1
    );
    await firstRenderStarted.promise;

    const secondRender = renderPageToCanvas(
      mockPdf as unknown as PDFDocumentProxy,
      1,
      mockCanvas,
      2
    );

    await secondRenderStarted.promise;
    const cancelPromise = cancelRenderForCanvas(mockCanvas);
    secondRenderSettled.resolve();
    await cancelPromise;

    await secondRender;
    await expect(firstRender).rejects.toMatchObject({
      name: 'RenderingCancelledException',
    });

    expect(firstRenderTask.cancel).toHaveBeenCalledTimes(1);
    expect(secondRenderTask.cancel).toHaveBeenCalledTimes(1);
  });

  it('should not start rendering after cancellation during getPage', async () => {
    const pageDeferred = createDeferred<typeof mockPage>();
    const renderTask = {
      promise: Promise.resolve(),
      cancel: vi.fn(),
    };
    const mockPage = {
      getViewport: vi.fn(() => ({ width: 100, height: 200 })),
      render: vi.fn(() => renderTask),
    };
    const mockPdf = {
      getPage: vi.fn(() => pageDeferred.promise),
    };
    const mockCanvas = {
      getContext: vi.fn(() => ({})),
      width: 0,
      height: 0,
    } as unknown as HTMLCanvasElement;

    let cancelled = false;
    const renderPromise = renderPageToCanvas(
      mockPdf as unknown as PDFDocumentProxy,
      1,
      mockCanvas,
      1,
      0,
      () => cancelled
    );

    cancelled = true;
    pageDeferred.resolve(mockPage);

    await expect(renderPromise).rejects.toMatchObject({
      name: 'RenderingCancelledException',
    });
    expect(mockPage.render).not.toHaveBeenCalled();
  });
});
