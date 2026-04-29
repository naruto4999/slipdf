import type { PDFDocumentProxy, PDFPageProxy } from "pdfjs-dist/types/src/display/api";

interface PdfJsModule {
  GlobalWorkerOptions: {
    workerSrc: string;
  };
  getDocument: (src: Uint8Array | ArrayBuffer | { data: Uint8Array }) => {
    promise: Promise<PDFDocumentProxy>;
  };
}

declare global {
  interface Window {
    __slipdfPdfJsModule?: PdfJsModule;
  }
}

let pdfjsModulePromise: Promise<PdfJsModule> | null = null;

const importPdfJsModule = new Function("path", "return import(path);") as (
  path: string
) => Promise<unknown>;

async function getPdfJs(): Promise<PdfJsModule> {
  if (!pdfjsModulePromise) {
    const override = typeof window !== "undefined" ? window.__slipdfPdfJsModule : undefined;

    pdfjsModulePromise = (override
      ? Promise.resolve(override)
      : importPdfJsModule("/pdf.min.mjs")).then((module) => {
      const pdfjs = module as PdfJsModule;
      pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
      return pdfjs;
    });
  }

  return pdfjsModulePromise;
}

export type RenderStatus = "idle" | "loading" | "ready" | "failed";

export interface RenderResult {
  status: RenderStatus;
  error?: string;
  pdf?: PDFDocumentProxy;
  pageCount?: number;
}

export type PdfViewport = ReturnType<PDFPageProxy["getViewport"]>;

function isRenderingCancelled(error: unknown): error is { name: string } {
  return typeof error === "object" && error !== null && "name" in error && error.name === "RenderingCancelledException";
}

function createRenderCancellationError(): Error {
  const error = new Error("PDF render was cancelled");
  error.name = "RenderingCancelledException";
  return error;
}

function throwIfCancelled(isCancelled?: () => boolean): void {
  if (isCancelled?.()) {
    throw createRenderCancellationError();
  }
}

// Track active render tasks per canvas so they can be cancelled before re-renders
const activeRenderTasks = new WeakMap<
  HTMLCanvasElement,
  ReturnType<PDFPageProxy["render"]>
>();

/**
 * Cancels any in-progress render task on the given canvas.
 * Call this from useEffect cleanup to handle React StrictMode double-invocation.
 */
export async function cancelRenderForCanvas(
  canvas: HTMLCanvasElement
): Promise<void> {
  const task = activeRenderTasks.get(canvas);
  if (task) {
    try {
      task.cancel();
      await task.promise;
    } catch {
      // Rejection is expected after cancellation or if the task already completed
    } finally {
      if (activeRenderTasks.get(canvas) === task) {
        activeRenderTasks.delete(canvas);
      }
    }
  }
}

/**
 * Loads a PDF document from a File object.
 */
export async function loadPdf(file: File): Promise<PDFDocumentProxy> {
  try {
    const arrayBuffer = new Uint8Array(await file.arrayBuffer());
    return await loadPdfFromBytes(arrayBuffer);
  } catch (error) {
    console.error("Failed to load PDF:", error);
    throw new Error("Failed to load PDF document");
  }
}

export async function loadPdfFromBytes(bytes: Uint8Array): Promise<PDFDocumentProxy> {
  const pdfjs = await getPdfJs();
  const loadingTask = pdfjs.getDocument({ data: bytes });
  return loadingTask.promise;
}

/**
 * Renders a specific page of a PDF document to a canvas.
 * Cancels any in-progress render on the same canvas before starting a new one.
 */
export async function renderPageToCanvas(
  pdf: PDFDocumentProxy,
  pageNumber: number,
  canvas: HTMLCanvasElement,
  scale: number = 1.0,
  rotation: number = 0,
  isCancelled?: () => boolean
): Promise<PdfViewport> {
  throwIfCancelled(isCancelled);

  // Cancel any in-progress render task on this canvas before starting a new one
  await cancelRenderForCanvas(canvas);
  throwIfCancelled(isCancelled);

  const page = await pdf.getPage(pageNumber);
  throwIfCancelled(isCancelled);

  const viewport = page.getViewport({ scale, rotation });

  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Canvas 2D context not available");
  }

  canvas.height = viewport.height;
  canvas.width = viewport.width;

  const renderTask = page.render({ canvasContext: context, viewport, canvas });
  activeRenderTasks.set(canvas, renderTask);

  try {
    await renderTask.promise;
    return viewport;
  } catch (error: unknown) {
    if (isRenderingCancelled(error)) {
      throw createRenderCancellationError();
    }

    throw error;
  } finally {
    if (activeRenderTasks.get(canvas) === renderTask) {
      activeRenderTasks.delete(canvas);
    }
  }
}
