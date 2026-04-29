"use client";

import { useRef, useState } from "react";
import type { PageViewport } from "pdfjs-dist/types/src/display/display_utils";
import { AnnotationTool, EditorPage, PdfAnnotation } from "@/lib/pdf/editor-types";

interface AnnotationOverlayProps {
  page: EditorPage;
  viewport: PageViewport;
  tool: AnnotationTool;
  pendingText: string;
  onAddAnnotation: (annotation: PdfAnnotation) => void;
}

interface DraftRectangle {
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
}

interface DraftInk {
  points: Array<{ x: number; y: number }>;
}

function createAnnotationId(): string {
  return crypto.randomUUID();
}

function toPdfPoint(viewport: PageViewport, x: number, y: number): { x: number; y: number } {
  const [pdfX, pdfY] = viewport.convertToPdfPoint(x, y);
  return { x: pdfX, y: pdfY };
}

function toViewportPoint(viewport: PageViewport, x: number, y: number): { x: number; y: number } {
  const [viewportX, viewportY] = viewport.convertToViewportPoint(x, y);
  return { x: viewportX, y: viewportY };
}

function getPointerPosition(event: React.PointerEvent<SVGSVGElement>): { x: number; y: number } {
  const bounds = event.currentTarget.getBoundingClientRect();
  return {
    x: event.clientX - bounds.left,
    y: event.clientY - bounds.top,
  };
}

export function AnnotationOverlay({
  page,
  viewport,
  tool,
  pendingText,
  onAddAnnotation,
}: AnnotationOverlayProps) {
  const [draftRectangle, setDraftRectangle] = useState<DraftRectangle | null>(null);
  const [draftInk, setDraftInk] = useState<DraftInk | null>(null);
  const pointerIdRef = useRef<number | null>(null);

  const isDrawing = tool === "highlight" || tool === "underline" || tool === "ink";

  const handlePointerDown = (event: React.PointerEvent<SVGSVGElement>) => {
    if (tool === "idle") {
      return;
    }

    const point = getPointerPosition(event);

    if (tool === "text") {
      const value = pendingText.trim();
      if (!value) {
        return;
      }

      const pdfPoint = toPdfPoint(viewport, point.x, point.y);
      onAddAnnotation({
        id: createAnnotationId(),
        kind: "text",
        x: pdfPoint.x,
        y: pdfPoint.y,
        text: value,
        size: 16,
        color: "black",
      });
      return;
    }

    pointerIdRef.current = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);

    if (tool === "ink") {
      setDraftInk({ points: [point] });
      return;
    }

    setDraftRectangle({
      startX: point.x,
      startY: point.y,
      currentX: point.x,
      currentY: point.y,
    });
  };

  const handlePointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
    if (pointerIdRef.current !== event.pointerId) {
      return;
    }

    const point = getPointerPosition(event);

    if (tool === "ink") {
      setDraftInk((current) =>
        current
          ? { points: [...current.points, point] }
          : { points: [point] }
      );
      return;
    }

    setDraftRectangle((current) =>
      current
        ? {
            ...current,
            currentX: point.x,
            currentY: point.y,
          }
        : current
    );
  };

  const handlePointerUp = (event: React.PointerEvent<SVGSVGElement>) => {
    if (pointerIdRef.current !== event.pointerId) {
      return;
    }

    pointerIdRef.current = null;
    event.currentTarget.releasePointerCapture(event.pointerId);

    if (tool === "ink") {
      if (draftInk && draftInk.points.length > 1) {
        onAddAnnotation({
          id: createAnnotationId(),
          kind: "ink",
          points: draftInk.points.map((point) => toPdfPoint(viewport, point.x, point.y)),
          color: "blue",
        });
      }

      setDraftInk(null);
      return;
    }

    if (!draftRectangle) {
      return;
    }

    const minX = Math.min(draftRectangle.startX, draftRectangle.currentX);
    const maxX = Math.max(draftRectangle.startX, draftRectangle.currentX);
    const minY = Math.min(draftRectangle.startY, draftRectangle.currentY);
    const maxY = Math.max(draftRectangle.startY, draftRectangle.currentY);

    if (tool === "highlight") {
      const bottomLeft = toPdfPoint(viewport, minX, maxY);
      const topRight = toPdfPoint(viewport, maxX, minY);

      onAddAnnotation({
        id: createAnnotationId(),
        kind: "highlight",
        x: bottomLeft.x,
        y: bottomLeft.y,
        width: Math.max(1, topRight.x - bottomLeft.x),
        height: Math.max(1, topRight.y - bottomLeft.y),
        color: "yellow",
      });
    }

    if (tool === "underline") {
      const startPoint = toPdfPoint(viewport, minX, maxY);
      const endPoint = toPdfPoint(viewport, maxX, maxY);

      onAddAnnotation({
        id: createAnnotationId(),
        kind: "underline",
        startX: startPoint.x,
        startY: startPoint.y,
        endX: endPoint.x,
        endY: endPoint.y,
        color: "red",
      });
    }

    setDraftRectangle(null);
  };

  return (
    <svg
      className="absolute inset-0"
      width={viewport.width}
      height={viewport.height}
      viewBox={`0 0 ${viewport.width} ${viewport.height}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      style={{ cursor: tool === "idle" ? "default" : "crosshair" }}
      aria-label={`Annotation overlay for ${page.label}`}
    >
      {page.annotations.map((annotation) => {
        if (annotation.kind === "highlight") {
          const topLeft = toViewportPoint(viewport, annotation.x, annotation.y + annotation.height);
          const bottomRight = toViewportPoint(viewport, annotation.x + annotation.width, annotation.y);
          return (
            <rect
              key={annotation.id}
              x={topLeft.x}
              y={topLeft.y}
              width={bottomRight.x - topLeft.x}
              height={bottomRight.y - topLeft.y}
              fill="rgba(255, 236, 61, 0.35)"
            />
          );
        }

        if (annotation.kind === "underline") {
          const start = toViewportPoint(viewport, annotation.startX, annotation.startY);
          const end = toViewportPoint(viewport, annotation.endX, annotation.endY);
          return (
            <line
              key={annotation.id}
              x1={start.x}
              y1={start.y}
              x2={end.x}
              y2={end.y}
              stroke="#d43c43"
              strokeWidth="2"
              strokeLinecap="round"
            />
          );
        }

        if (annotation.kind === "ink") {
          const points = annotation.points.map((point) => toViewportPoint(viewport, point.x, point.y));
          return (
            <polyline
              key={annotation.id}
              points={points.map((point) => `${point.x},${point.y}`).join(" ")}
              fill="none"
              stroke="#2563eb"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          );
        }

        const point = toViewportPoint(viewport, annotation.x, annotation.y);
        return (
          <text
            key={annotation.id}
            x={point.x}
            y={point.y}
            fill="#111827"
            fontSize={annotation.size}
          >
            {annotation.text}
          </text>
        );
      })}

      {draftRectangle ? (
        <rect
          x={Math.min(draftRectangle.startX, draftRectangle.currentX)}
          y={Math.min(draftRectangle.startY, draftRectangle.currentY)}
          width={Math.abs(draftRectangle.currentX - draftRectangle.startX)}
          height={Math.abs(draftRectangle.currentY - draftRectangle.startY)}
          fill={tool === "highlight" ? "rgba(255, 236, 61, 0.2)" : "transparent"}
          stroke={tool === "underline" ? "#d43c43" : "rgba(255, 236, 61, 0.5)"}
          strokeDasharray={tool === "underline" ? undefined : "6 4"}
        />
      ) : null}

      {draftInk ? (
        <polyline
          points={draftInk.points.map((point) => `${point.x},${point.y}`).join(" ")}
          fill="none"
          stroke="#2563eb"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : null}

      {!isDrawing && tool !== "text" ? (
        <rect width={viewport.width} height={viewport.height} fill="transparent" pointerEvents="none" />
      ) : null}
    </svg>
  );
}
