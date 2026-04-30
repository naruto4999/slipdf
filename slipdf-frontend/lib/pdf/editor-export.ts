import {
  degrees,
  PDFDocument,
  PDFFont,
  PDFPage,
  rgb,
  StandardFonts,
  type Rotation,
} from "pdf-lib";
import { EditorSourceDocument, ExistingTextEdit, InkAnnotation, PdfAnnotation, PdfEditorState } from "@/lib/pdf/editor-types";
import { parsePageRangeInput } from "@/lib/pdf/page-ranges";

function getSourceDocumentMap(sourceDocuments: EditorSourceDocument[]): Map<string, EditorSourceDocument> {
  return new Map(sourceDocuments.map((document) => [document.id, document]));
}

function normalizeRotation(rotation: number): number {
  const normalized = rotation % 360;
  return normalized < 0 ? normalized + 360 : normalized;
}

function buildInkPath(annotation: InkAnnotation): string {
  const [firstPoint, ...remainingPoints] = annotation.points;
  if (!firstPoint) {
    return "";
  }

  const segments = [`M ${firstPoint.x} ${firstPoint.y}`];
  for (const point of remainingPoints) {
    segments.push(`L ${point.x} ${point.y}`);
  }

  return segments.join(" ");
}

function applyAnnotation(page: PDFPage, annotation: PdfAnnotation): void {
  switch (annotation.kind) {
    case "highlight": {
      page.drawRectangle({
        x: annotation.x,
        y: annotation.y,
        width: annotation.width,
        height: annotation.height,
        color: rgb(1, 0.95, 0.2),
        opacity: 0.35,
        borderOpacity: 0,
      });
      return;
    }
    case "underline": {
      page.drawLine({
        start: { x: annotation.startX, y: annotation.startY },
        end: { x: annotation.endX, y: annotation.endY },
        color: rgb(0.84, 0.15, 0.18),
        thickness: 2,
        opacity: 0.9,
      });
      return;
    }
    case "ink": {
      if (annotation.points.length < 2) {
        return;
      }

      const path = buildInkPath(annotation);
      if (!path) {
        return;
      }

      page.drawSvgPath(path, {
        borderColor: rgb(0.1, 0.33, 0.95),
        borderWidth: 2,
        opacity: 0.95,
      });
      return;
    }
    case "text": {
      page.drawText(annotation.text, {
        x: annotation.x,
        y: annotation.y,
        size: annotation.size,
        color: rgb(0.1, 0.1, 0.1),
      });
    }
  }
}

function resolveTextEditDrawY(textEdit: ExistingTextEdit): number {
  return textEdit.y + Math.max(1, (textEdit.height - textEdit.fontSize) / 2);
}

function applyExistingTextEdit(page: PDFPage, textEdit: ExistingTextEdit, font: PDFFont): void {
  page.drawRectangle({
    x: textEdit.x,
    y: textEdit.y,
    width: textEdit.width,
    height: textEdit.height,
    color: rgb(1, 1, 1),
    opacity: 1,
    borderOpacity: 0,
  });

  if (!textEdit.replacementText) {
    return;
  }

  page.drawText(textEdit.replacementText, {
    x: textEdit.x,
    y: resolveTextEditDrawY(textEdit),
    size: textEdit.fontSize,
    color: rgb(0.1, 0.1, 0.1),
    font,
  });
}

export function applyExistingTextEditsToPage(page: PDFPage, textEdits: ExistingTextEdit[], font: PDFFont): void {
  for (const textEdit of textEdits) {
    applyExistingTextEdit(page, textEdit, font);
  }
}

export function applyAnnotationsToPage(page: PDFPage, annotations: PdfAnnotation[]): void {
  for (const annotation of annotations) {
    applyAnnotation(page, annotation);
  }
}

async function buildPdfFromPages(
  sourceDocuments: EditorSourceDocument[],
  state: PdfEditorState,
  pageIndexes: number[]
): Promise<Uint8Array> {
  const outputPdf = await PDFDocument.create();
  const defaultFont = await outputPdf.embedFont(StandardFonts.Helvetica);
  const sourceDocumentMap = getSourceDocumentMap(sourceDocuments);

  for (const pageIndex of pageIndexes) {
    const editorPage = state.pages[pageIndex];
    if (!editorPage) {
      continue;
    }

    const sourceDocument = sourceDocumentMap.get(editorPage.sourceDocumentId);
    if (!sourceDocument) {
      throw new Error(`Missing source document for page ${editorPage.id}`);
    }

    const loadedSource = await PDFDocument.load(sourceDocument.bytes);
    const [copiedPage] = await outputPdf.copyPages(loadedSource, [editorPage.sourcePageIndex]);
    const existingRotation = (copiedPage.getRotation() as Rotation).angle ?? 0;
    copiedPage.setRotation(degrees(normalizeRotation(existingRotation + editorPage.rotation)));
    outputPdf.addPage(copiedPage);
    applyExistingTextEditsToPage(copiedPage, editorPage.textEdits, defaultFont);
    applyAnnotationsToPage(copiedPage, editorPage.annotations);
  }

  return outputPdf.save();
}

export async function exportEditedPdf(
  sourceDocuments: EditorSourceDocument[],
  state: PdfEditorState
): Promise<Uint8Array> {
  return buildPdfFromPages(
    sourceDocuments,
    state,
    state.pages.map((_, index) => index)
  );
}

export async function exportSplitPdf(
  sourceDocuments: EditorSourceDocument[],
  state: PdfEditorState
): Promise<Uint8Array> {
  const pageIndexes = parsePageRangeInput(state.splitRangeText, state.pages.length);
  return buildPdfFromPages(sourceDocuments, state, pageIndexes);
}

export function downloadPdf(bytes: Uint8Array, fileName: string): void {
  const normalizedBytes = Uint8Array.from(bytes);
  const blob = new Blob([normalizedBytes], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  // Some browsers can drop the download if the object URL is revoked
  // in the same task as the synthetic click.
  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 0);
}
