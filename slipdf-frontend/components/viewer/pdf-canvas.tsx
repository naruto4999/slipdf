"use client";

import { useEffect, useRef, useState } from "react";
import type * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";
import {
  renderPageToCanvas,
  cancelRenderForCanvas,
  RenderStatus,
} from "@/lib/pdf/rendering";

interface PdfCanvasProps {
  pdf: pdfjs.PDFDocumentProxy;
  pageNumber: number;
  scale?: number;
  onRenderStatusChange?: (status: RenderStatus) => void;
}

export function PdfCanvas({
  pdf,
  pageNumber,
  scale = 1.0,
  onRenderStatusChange,
}: PdfCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<RenderStatus>("idle");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!canvasRef.current || !pdf) return;

    let isCancelled = false;
    const canvas = canvasRef.current;

    const render = async () => {
      setStatus("loading");
      onRenderStatusChange?.("loading");
      setError(null);

      try {
        await renderPageToCanvas(pdf, pageNumber, canvas, scale, () => isCancelled);

        if (!isCancelled) {
          setStatus("ready");
          onRenderStatusChange?.("ready");
        }
      } catch (err: any) {
        // RenderingCancelledException is expected from StrictMode cleanup — not an error
        if (err?.name === "RenderingCancelledException") return;

        if (!isCancelled) {
          console.error("Render error:", err);
          setStatus("failed");
          onRenderStatusChange?.("failed");
          setError("Failed to render page");
        }
      }
    };

    render();

    return () => {
      isCancelled = true;
      // ✅ Actually cancel the in-flight pdfjs task so the next render()
      // call on the same canvas doesn't collide with it.
      // This is what fixes the StrictMode double-invoke crash.
      void cancelRenderForCanvas(canvas);
    };
  }, [pdf, pageNumber, scale, onRenderStatusChange]);

  return (
    <div className="relative flex justify-center p-4">
      {status === "loading" && (
        <div className="absolute inset-0 flex items-center justify-center bg-muted/20 animate-pulse">
          <p className="text-sm font-medium">Rendering...</p>
        </div>
      )}
      {status === "failed" && (
        <div className="absolute inset-0 flex items-center justify-center bg-destructive/10">
          <p className="text-sm font-medium text-destructive">{error}</p>
        </div>
      )}
      <canvas
        ref={canvasRef}
        className="max-w-full h-auto shadow-xl bg-white transition-opacity duration-300"
        style={{ opacity: status === "ready" ? 1 : 0.6 }}
        aria-label={`PDF Page ${pageNumber}`}
      />
    </div>
  );
}
