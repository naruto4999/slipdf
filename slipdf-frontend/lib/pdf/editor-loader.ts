import type { PDFDocumentProxy } from "pdfjs-dist/types/src/display/api";
import { EditorSourceDocument } from "@/lib/pdf/editor-types";
import { loadPdfFromBytes } from "@/lib/pdf/rendering";
import { StagingEntry } from "@/lib/pdf/types";

export interface LoadedEditorDocument {
  source: EditorSourceDocument;
  pdf: PDFDocumentProxy;
}

export async function loadEditorDocuments(entries: StagingEntry[]): Promise<LoadedEditorDocument[]> {
  const sortedEntries = [...entries].sort((left, right) => left.order - right.order);

  return Promise.all(
    sortedEntries.map(async (entry) => {
      const bytes = new Uint8Array(await entry.file.arrayBuffer());
      const pdf = await loadPdfFromBytes(bytes);

      return {
        source: {
          id: entry.id,
          name: entry.file.name,
          bytes,
          pageCount: pdf.numPages,
        },
        pdf,
      };
    })
  );
}
