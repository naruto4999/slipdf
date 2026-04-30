"use client";

import type { PageViewport } from "pdfjs-dist/types/src/display/display_utils";
import { ExistingTextEdit, ExistingTextTarget } from "@/lib/pdf/editor-types";

interface ExistingTextOverlayProps {
  active: boolean;
  viewport: PageViewport;
  targets: ExistingTextTarget[];
  textEdits: ExistingTextEdit[];
  selectedTargetId: string | null;
  onSelectTarget: (target: ExistingTextTarget) => void;
  onClearSelection: () => void;
  onChangeReplacement: (target: ExistingTextTarget, replacementText: string) => void;
}

function toViewportPoint(viewport: PageViewport, x: number, y: number): { x: number; y: number } {
  const [viewportX, viewportY] = viewport.convertToViewportPoint(x, y);
  return { x: viewportX, y: viewportY };
}

function getTargetRect(viewport: PageViewport, target: ExistingTextTarget) {
  const topLeft = toViewportPoint(viewport, target.x, target.y + target.height);
  const bottomRight = toViewportPoint(viewport, target.x + target.width, target.y);
  const baseline = toViewportPoint(viewport, target.x, target.baselineY);

  return {
    left: topLeft.x,
    top: topLeft.y,
    width: bottomRight.x - topLeft.x,
    height: bottomRight.y - topLeft.y,
    baselineY: baseline.y,
  };
}

function getViewportFontSize(target: ExistingTextTarget, rect: ReturnType<typeof getTargetRect>): number {
  if (target.height <= 0) {
    return Math.max(12, rect.height);
  }

  const scale = rect.height / target.height;
  return Math.max(12, target.fontSize * scale);
}

export function ExistingTextOverlay({
  active,
  viewport,
  targets,
  textEdits,
  selectedTargetId,
  onSelectTarget,
  onClearSelection,
  onChangeReplacement,
}: ExistingTextOverlayProps) {
  const selectedTarget = targets.find((target) => target.id === selectedTargetId) ?? null;
  const selectedTextEdit = selectedTarget
    ? textEdits.find((textEdit) => textEdit.id === selectedTarget.id) ?? null
    : null;

  return (
    <div className="absolute inset-0">
      <svg
        className="absolute inset-0"
        width={viewport.width}
        height={viewport.height}
        viewBox={`0 0 ${viewport.width} ${viewport.height}`}
        onPointerDown={(event) => {
          if (active && event.target === event.currentTarget) {
            onClearSelection();
          }
        }}
        style={{ pointerEvents: active ? "auto" : "none" }}
        aria-label="Existing text editing overlay"
      >
        {textEdits.map((textEdit) => {
          const rect = getTargetRect(viewport, textEdit);
          const fontSize = getViewportFontSize(textEdit, rect);
          return (
            <g key={textEdit.id} pointerEvents="none">
              <rect
                x={rect.left}
                y={rect.top}
                width={rect.width}
                height={rect.height}
                fill="white"
              />
              {textEdit.replacementText ? (
                <text
                  x={rect.left}
                  y={rect.baselineY}
                  fill="#111827"
                  fontSize={fontSize}
                  fontFamily={textEdit.fontFamily}
                >
                  {textEdit.replacementText}
                </text>
              ) : null}
            </g>
          );
        })}

        {active
          ? targets.map((target) => {
              const rect = getTargetRect(viewport, target);
              const isSelected = target.id === selectedTargetId;

              return (
                <rect
                  key={target.id}
                  x={rect.left}
                  y={rect.top}
                  width={Math.max(1, rect.width)}
                  height={Math.max(1, rect.height)}
                  fill={isSelected ? "rgba(59, 130, 246, 0.12)" : "transparent"}
                  stroke={isSelected ? "#2563eb" : "rgba(37, 99, 235, 0.45)"}
                  strokeDasharray={isSelected ? undefined : "4 3"}
                  rx="2"
                  onPointerDown={(event) => {
                    event.stopPropagation();
                    onSelectTarget(target);
                  }}
                />
              );
            })
          : null}
      </svg>

      {active && selectedTarget ? (() => {
        const rect = getTargetRect(viewport, selectedTarget);
        const fontSize = getViewportFontSize(selectedTarget, rect);
        return (
          <input
            type="text"
            value={selectedTextEdit?.replacementText ?? selectedTarget.text}
            onChange={(event) => onChangeReplacement(selectedTarget, event.target.value)}
            className="absolute rounded-md border border-primary bg-white text-slate-900 shadow-lg outline-none"
            style={{
              left: Math.max(0, rect.left - 4),
              top: Math.max(0, rect.top - 4),
              width: Math.max(rect.width + 8, 180),
              height: Math.max(rect.height + 8, fontSize + 10),
              paddingLeft: 4,
              paddingRight: 4,
              fontSize,
              lineHeight: 1,
              fontFamily: selectedTarget.fontFamily,
            }}
            autoFocus
            aria-label="Edit existing PDF text"
          />
        );
      })() : null}
    </div>
  );
}
