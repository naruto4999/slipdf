"use client";

import { useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist/types/src/display/api";
import {
  renderPageToCanvas,
  cancelRenderForCanvas,
  type PdfViewport,
  RenderStatus,
} from "@/lib/pdf/rendering";

function isRenderingCancelled(error: unknown): error is { name: string } {
  return typeof error === "object" && error !== null && "name" in error && error.name === "RenderingCancelledException";
}

interface PdfCanvasProps {
  pdf: PDFDocumentProxy;
  pageNumber: number;
  scale?: number;
  rotation?: number;
  onRenderStatusChange?: (status: RenderStatus) => void;
  onViewportChange?: (viewport: PdfViewport) => void;
  overlay?: (viewport: PdfViewport) => React.ReactNode;
}

export function PdfCanvas({
  pdf,
  pageNumber,
  scale = 1.0,
  rotation = 0,
  onRenderStatusChange,
  onViewportChange,
  overlay,
}: PdfCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<RenderStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [dimensions, setDimensions] = useState<{ width: number; height: number } | null>(null);
  const [viewport, setViewport] = useState<PdfViewport | null>(null);

  useEffect(() => {
    if (!canvasRef.current || !pdf) return;

    let isCancelled = false;
    const canvas = canvasRef.current;

    const render = async () => {
      setStatus("loading");
      onRenderStatusChange?.("loading");
      setError(null);
      setViewport(null);
      setDimensions(null);

      try {
        const viewport = await renderPageToCanvas(
          pdf,
          pageNumber,
          canvas,
          scale,
          rotation,
          () => isCancelled
        );

        if (!isCancelled) {
          setDimensions({ width: viewport.width, height: viewport.height });
          setViewport(viewport);
          onViewportChange?.(viewport);
          setStatus("ready");
          onRenderStatusChange?.("ready");
        }
      } catch (err: unknown) {
        // RenderingCancelledException is expected from StrictMode cleanup — not an error
        if (isRenderingCancelled(err)) return;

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
  }, [pdf, pageNumber, scale, rotation, onRenderStatusChange, onViewportChange]);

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
      <div
        className="relative shadow-xl bg-white"
        style={dimensions ? { width: dimensions.width, height: dimensions.height } : undefined}
      >
        <canvas
          ref={canvasRef}
          className="block bg-white transition-opacity duration-300"
          style={{ opacity: status === "ready" ? 1 : 0.6 }}
          aria-label={`PDF Page ${pageNumber}`}
        />
        {viewport && overlay ? overlay(viewport) : null}
      </div>
    </div>
  );
}
