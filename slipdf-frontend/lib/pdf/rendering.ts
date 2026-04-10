import * as pdfjs from 'pdfjs-dist';

// Set worker source to a CDN for simplicity in Phase 2
// In a real prod setup, this should be served from the public folder
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`;

export type RenderStatus = 'idle' | 'loading' | 'ready' | 'failed';

export interface RenderResult {
  status: RenderStatus;
  error?: string;
  pdf?: pdfjs.PDFDocumentProxy;
  pageCount?: number;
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
    console.error('Failed to load PDF:', error);
    throw new Error('Failed to load PDF document');
  }
}

/**
 * Renders a specific page of a PDF document to a canvas.
 */
export async function renderPageToCanvas(
  pdf: pdfjs.PDFDocumentProxy,
  pageNumber: number,
  canvas: HTMLCanvasElement,
  scale: number = 1.0
): Promise<void> {
  try {
    const page = await pdf.getPage(pageNumber);
    const viewport = page.getViewport({ scale });
    
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Canvas 2D context not available');
    }
    
    // Set canvas dimensions according to viewport
    canvas.height = viewport.height;
    canvas.width = viewport.width;
    
    const renderContext = {
      canvasContext: context,
      viewport: viewport,
    };
    
    const renderTask = page.render(renderContext);
    await renderTask.promise;
  } catch (error) {
    console.error(`Failed to render page ${pageNumber}:`, error);
    throw error;
  }
}
