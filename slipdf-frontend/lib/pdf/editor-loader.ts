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

      // PDF.js may transfer ownership of the typed array to its worker. Keep
      // the original bytes intact for export by passing a copy to rendering.
      const renderBytes = Uint8Array.from(bytes);
      const pdf = await loadPdfFromBytes(renderBytes);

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
