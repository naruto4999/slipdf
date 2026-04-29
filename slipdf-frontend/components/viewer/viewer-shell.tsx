"use client";

import { useEffect, useMemo, useState } from "react";
import { Download, Eraser, Highlighter, LoaderCircle, Pencil, RotateCcw, RotateCw, Scissors, SquareMousePointer, Trash2, Type } from "lucide-react";
import { AnnotationOverlay } from "@/components/viewer/annotation-overlay";
import { PdfCanvas } from "@/components/viewer/pdf-canvas";
import { RoutingBanner } from "@/components/viewer/routing-banner";
import { ThumbnailRail } from "@/components/viewer/thumbnail-rail";
import { loadEditorDocuments, type LoadedEditorDocument } from "@/lib/pdf/editor-loader";
import { downloadPdf, exportEditedPdf, exportSplitPdf } from "@/lib/pdf/editor-export";
import {
  addAnnotationToActivePage,
  clearSelection,
  createEditorState,
  deleteTargetPages,
  getActivePage,
  moveActivePage,
  removeLastAnnotationFromActivePage,
  rotateTargetPages,
  selectAllPages,
  setActivePage,
  togglePageSelection,
  updateSplitRangeText,
} from "@/lib/pdf/editor-state";
import type { AnnotationTool, PdfAnnotation, PdfEditorState } from "@/lib/pdf/editor-types";
import type { PdfSession } from "@/lib/pdf/types";
import { DEFAULT_ZOOM, setZoom } from "@/lib/pdf/zoom";
import { cn } from "@/lib/utils";

interface ViewerShellProps {
  session: PdfSession;
}

function buildExportName(session: PdfSession, suffix: string): string {
  if (session.accepted.length === 1) {
    return session.accepted[0].file.name.replace(/\.pdf$/i, `${suffix}.pdf`);
  }

  return `slipdf${suffix}.pdf`;
}

function ToolButton({
  active,
  label,
  onClick,
  children,
}: {
  active?: boolean;
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex h-10 items-center gap-2 rounded-md border px-3 text-sm font-medium transition-colors",
        active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background hover:bg-muted"
      )}
      aria-pressed={active}
    >
      {children}
      {label}
    </button>
  );
}

export function ViewerShell({ session }: ViewerShellProps) {
  const [documents, setDocuments] = useState<LoadedEditorDocument[]>([]);
  const [editorState, setEditorState] = useState<PdfEditorState | null>(null);
  const [tool, setTool] = useState<AnnotationTool>("idle");
  const [pendingText, setPendingText] = useState("Add text");
  const [zoom, setViewerZoom] = useState(DEFAULT_ZOOM);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const loadedDocuments = await loadEditorDocuments(session.accepted);
        if (cancelled) {
          return;
        }

        setDocuments(loadedDocuments);
        setEditorState(createEditorState(loadedDocuments.map((document) => document.source)));
      } catch (error: unknown) {
        console.error("Failed to load editor documents:", error);

        if (!cancelled) {
          setError(error instanceof Error ? error.message : "Failed to load the PDF editor.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, [session.accepted]);

  const sourceDocuments = useMemo(() => documents.map((document) => document.source), [documents]);
  const activePage = editorState ? getActivePage(editorState) : null;
  const activePageIndex = editorState && activePage
    ? editorState.pages.findIndex((page) => page.id === activePage.id)
    : -1;
  const activeDocument = activePage
    ? documents.find((document) => document.source.id === activePage.sourceDocumentId)
    : undefined;

  const updateState = (updater: (current: PdfEditorState) => PdfEditorState) => {
    setEditorState((current) => (current ? updater(current) : current));
  };

  const handleExport = async () => {
    if (!editorState) {
      return;
    }

    try {
      setExporting(true);
      setError(null);
      const bytes = await exportEditedPdf(sourceDocuments, editorState);
      downloadPdf(bytes, buildExportName(session, "-edited"));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Failed to export the edited PDF.");
    } finally {
      setExporting(false);
    }
  };

  const handleSplitExport = async () => {
    if (!editorState) {
      return;
    }

    try {
      setExporting(true);
      setError(null);
      const bytes = await exportSplitPdf(sourceDocuments, editorState);
      downloadPdf(bytes, buildExportName(session, "-split"));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Failed to export the selected page range.");
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center gap-3 bg-muted/20 text-sm text-muted-foreground">
        <LoaderCircle className="h-5 w-5 animate-spin" />
        Loading editor...
      </div>
    );
  }

  if (error && !editorState) {
    return (
      <div className="flex flex-1 items-center justify-center p-6">
        <div className="rounded-lg border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      </div>
    );
  }

  if (!editorState || !activePage || !activeDocument) {
    return (
      <div className="flex flex-1 items-center justify-center p-6 text-sm text-muted-foreground">
        No pages are available in this editor session.
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <RoutingBanner status={session.routingStatus} />

      <div className="border-b bg-background px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => updateState((state) => rotateTargetPages(state, -90))}
            className="inline-flex h-10 items-center gap-2 rounded-md border border-border px-3 text-sm font-medium hover:bg-muted"
          >
            <RotateCcw className="h-4 w-4" />
            Rotate Left
          </button>
          <button
            type="button"
            onClick={() => updateState((state) => rotateTargetPages(state, 90))}
            className="inline-flex h-10 items-center gap-2 rounded-md border border-border px-3 text-sm font-medium hover:bg-muted"
          >
            <RotateCw className="h-4 w-4" />
            Rotate Right
          </button>
          <button
            type="button"
            onClick={() => updateState(deleteTargetPages)}
            className="inline-flex h-10 items-center gap-2 rounded-md border border-border px-3 text-sm font-medium hover:bg-muted"
          >
            <Trash2 className="h-4 w-4" />
            Delete Pages
          </button>
          <button
            type="button"
            onClick={() => updateState(selectAllPages)}
            className="inline-flex h-10 items-center rounded-md border border-border px-3 text-sm font-medium hover:bg-muted"
          >
            Select All
          </button>
          <button
            type="button"
            onClick={() => updateState(clearSelection)}
            className="inline-flex h-10 items-center rounded-md border border-border px-3 text-sm font-medium hover:bg-muted"
          >
            Clear Selection
          </button>
          <button
            type="button"
            onClick={() => updateState(removeLastAnnotationFromActivePage)}
            className="inline-flex h-10 items-center gap-2 rounded-md border border-border px-3 text-sm font-medium hover:bg-muted"
          >
            <Eraser className="h-4 w-4" />
            Undo Markup
          </button>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={editorState.splitRangeText}
              onChange={(event) => updateState((state) => updateSplitRangeText(state, event.target.value))}
              placeholder="Split range: 1-2, 4"
              className="h-10 w-40 rounded-md border border-input bg-background px-3 text-sm"
              aria-label="Page range to export"
            />
            <button
              type="button"
              onClick={handleSplitExport}
              disabled={exporting}
              className="inline-flex h-10 items-center gap-2 rounded-md border border-border px-3 text-sm font-medium hover:bg-muted disabled:opacity-50"
            >
              <Scissors className="h-4 w-4" />
              Export Range
            </button>
            <button
              type="button"
              onClick={handleExport}
              disabled={exporting}
              className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground hover:opacity-95 disabled:opacity-50"
            >
              <Download className="h-4 w-4" />
              Export PDF
            </button>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <ToolButton active={tool === "idle"} label="Pointer" onClick={() => setTool("idle")}>
            <SquareMousePointer className="h-4 w-4" />
          </ToolButton>
          <ToolButton active={tool === "highlight"} label="Highlight" onClick={() => setTool("highlight")}>
            <Highlighter className="h-4 w-4" />
          </ToolButton>
          <ToolButton active={tool === "underline"} label="Underline" onClick={() => setTool("underline")}>
            <Pencil className="h-4 w-4" />
          </ToolButton>
          <ToolButton active={tool === "ink"} label="Draw" onClick={() => setTool("ink")}>
            <Pencil className="h-4 w-4" />
          </ToolButton>
          <ToolButton active={tool === "text"} label="Add Text" onClick={() => setTool("text")}>
            <Type className="h-4 w-4" />
          </ToolButton>
          <input
            type="text"
            value={pendingText}
            onChange={(event) => setPendingText(event.target.value)}
            className="h-10 min-w-52 rounded-md border border-input bg-background px-3 text-sm"
            placeholder="Text to place on page"
            aria-label="Text annotation content"
          />
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => setViewerZoom((current) => setZoom(current - 0.25))}
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-border hover:bg-muted"
              aria-label="Zoom out"
            >
              -
            </button>
            <span className="w-16 text-center text-sm font-medium">{Math.round(zoom * 100)}%</span>
            <button
              type="button"
              onClick={() => setViewerZoom((current) => setZoom(current + 0.25))}
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-border hover:bg-muted"
              aria-label="Zoom in"
            >
              +
            </button>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <span>
            Composed page {activePageIndex + 1} of {editorState.pages.length}
          </span>
          <span>
            Source: {activePage.sourceName} page {activePage.sourcePageIndex + 1}
          </span>
          <span>{editorState.selectedPageIds.length} selected</span>
          {error ? <span className="text-destructive">{error}</span> : null}
        </div>
      </div>

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <div className="hidden md:flex">
          <ThumbnailRail
            pages={editorState.pages}
            activePageId={editorState.activePageId}
            selectedPageIds={editorState.selectedPageIds}
            onPageChange={(pageId) => updateState((state) => setActivePage(state, pageId))}
            onToggleSelection={(pageId) => updateState((state) => togglePageSelection(state, pageId))}
            onMovePage={(direction) => updateState((state) => moveActivePage(state, direction))}
          />
        </div>

        <div className="flex-1 overflow-auto p-4 md:p-8 bg-muted/30">
          <PdfCanvas
            pdf={activeDocument.pdf}
            pageNumber={activePage.sourcePageIndex + 1}
            scale={zoom}
            rotation={activePage.rotation}
            overlay={(viewport) => (
              <AnnotationOverlay
                page={activePage}
                viewport={viewport}
                tool={tool}
                pendingText={pendingText}
                onAddAnnotation={(annotation: PdfAnnotation) => {
                  updateState((state) => addAnnotationToActivePage(state, annotation));
                }}
              />
            )}
          />
        </div>
      </div>
    </div>
  );
}
