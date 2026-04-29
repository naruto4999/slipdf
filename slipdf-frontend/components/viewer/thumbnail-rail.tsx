"use client";

import { CheckSquare, ChevronDown, ChevronUp, RotateCw, Square } from "lucide-react";
import { EditorPage } from "@/lib/pdf/editor-types";
import { cn } from "@/lib/utils";

interface ThumbnailRailProps {
  pages: EditorPage[];
  activePageId: string | null;
  selectedPageIds: string[];
  onPageChange: (pageId: string) => void;
  onToggleSelection: (pageId: string) => void;
  onMovePage: (direction: "up" | "down") => void;
  className?: string;
}

export function ThumbnailRail({
  pages,
  activePageId,
  selectedPageIds,
  onPageChange,
  onToggleSelection,
  onMovePage,
  className,
}: ThumbnailRailProps) {
  return (
    <div className={cn("w-64 border-r bg-muted/30 overflow-y-auto p-4 flex flex-col gap-3", className)}>
      {pages.map((page, index) => {
        const isActive = page.id === activePageId;
        const isSelected = selectedPageIds.includes(page.id);
        const pageNumber = index + 1;

        return (
          <div
            key={page.id}
            className={cn(
              "rounded-lg border p-3 transition-colors",
              isActive ? "border-primary bg-background shadow-sm" : "border-border bg-background/80"
            )}
          >
            <button
              type="button"
              onClick={() => onPageChange(page.id)}
              className="w-full text-left space-y-2"
              aria-label={`Go to page ${pageNumber}`}
              aria-current={isActive ? "page" : undefined}
            >
              <div className="aspect-[3/4] w-full rounded border border-border bg-muted flex items-center justify-center text-3xl font-bold text-muted-foreground/40">
                {pageNumber}
              </div>
              <div>
                <p className="text-sm font-medium">Page {pageNumber}</p>
                <p className="text-xs text-muted-foreground truncate">{page.sourceName}</p>
              </div>
            </button>

            <div className="mt-3 flex items-center justify-between gap-2 text-xs text-muted-foreground">
              <button
                type="button"
                onClick={() => onToggleSelection(page.id)}
                className="inline-flex items-center gap-1 rounded px-2 py-1 hover:bg-muted"
                aria-label={isSelected ? `Deselect page ${pageNumber}` : `Select page ${pageNumber}`}
              >
                {isSelected ? <CheckSquare className="h-4 w-4" /> : <Square className="h-4 w-4" />}
                Select
              </button>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    onPageChange(page.id);
                    onMovePage("up");
                  }}
                  disabled={index === 0}
                  className="rounded p-1 hover:bg-muted disabled:opacity-30"
                  aria-label={`Move page ${pageNumber} up`}
                >
                  <ChevronUp className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onPageChange(page.id);
                    onMovePage("down");
                  }}
                  disabled={index === pages.length - 1}
                  className="rounded p-1 hover:bg-muted disabled:opacity-30"
                  aria-label={`Move page ${pageNumber} down`}
                >
                  <ChevronDown className="h-4 w-4" />
                </button>
              </div>
            </div>

            {page.rotation !== 0 ? (
              <div className="mt-2 inline-flex items-center gap-1 rounded bg-muted px-2 py-1 text-[11px] font-medium text-muted-foreground">
                <RotateCw className="h-3.5 w-3.5" />
                {page.rotation} deg
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
