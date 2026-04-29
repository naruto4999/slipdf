import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";

pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

export type RenderStatus = "idle" | "loading" | "ready" | "failed";

export interface RenderResult {
  status: RenderStatus;
  error?: string;
  pdf?: pdfjs.PDFDocumentProxy;
  pageCount?: number;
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
  ReturnType<pdfjs.PDFPageProxy["render"]>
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
export async function loadPdf(file: File): Promise<pdfjs.PDFDocumentProxy> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjs.getDocument({ data: arrayBuffer });
    return await loadingTask.promise;
  } catch (error) {
    console.error("Failed to load PDF:", error);
    throw new Error("Failed to load PDF document");
  }
}

/**
 * Renders a specific page of a PDF document to a canvas.
 * Cancels any in-progress render on the same canvas before starting a new one.
 */
export async function renderPageToCanvas(
  pdf: pdfjs.PDFDocumentProxy,
  pageNumber: number,
  canvas: HTMLCanvasElement,
  scale: number = 1.0,
  isCancelled?: () => boolean
): Promise<void> {
  throwIfCancelled(isCancelled);

  // Cancel any in-progress render task on this canvas before starting a new one
  await cancelRenderForCanvas(canvas);
  throwIfCancelled(isCancelled);

  const page = await pdf.getPage(pageNumber);
  throwIfCancelled(isCancelled);

  const viewport = page.getViewport({ scale });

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
  } catch (error: any) {
    if (error?.name === "RenderingCancelledException") return;
    throw error;
  } finally {
    if (activeRenderTasks.get(canvas) === renderTask) {
      activeRenderTasks.delete(canvas);
    }
  }
}
