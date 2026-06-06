import type { PDFDocumentProxy } from "pdfjs-dist/types/src/display/api";
import { ExistingTextTarget } from "@/lib/pdf/editor-types";

interface PdfJsTextItem {
  str: string;
  width: number;
  height: number;
  dir?: string;
  fontName?: string;
  transform: [number, number, number, number, number, number];
}

function resolveFontFamily(fontName?: string): string {
  const normalized = fontName?.toLowerCase() ?? "";

  if (normalized.includes("times")) {
    return '"Times New Roman", Times, serif';
  }

  if (normalized.includes("courier")) {
    return '"Courier New", Courier, monospace';
  }

  if (
    normalized.includes("arial") ||
    normalized.includes("helvetica") ||
    normalized.includes("sans")
  ) {
    return "Arial, Helvetica, sans-serif";
  }

  if (normalized.includes("calibri")) {
    return "Calibri, Arial, sans-serif";
  }

  if (normalized.includes("cambria")) {
    return 'Cambria, "Times New Roman", serif';
  }

  return "Arial, Helvetica, sans-serif";
}

function isTextItem(item: unknown): item is PdfJsTextItem {
  return (
    typeof item === "object" &&
    item !== null &&
    "str" in item &&
    "transform" in item &&
    Array.isArray((item as { transform: unknown }).transform)
  );
}

function buildTargetId(pageNumber: number, itemIndex: number): string {
  return `page-${pageNumber}-text-${itemIndex}`;
}

export function normalizeTextItemsToTargets(
  items: unknown[],
  pageNumber: number
): ExistingTextTarget[] {
  return items.flatMap((item, itemIndex) => {
    if (!isTextItem(item)) {
      return [];
    }

    const text = item.str.trim();
    if (!text) {
      return [];
    }

    const [a, b, c, d, e, f] = item.transform;
    const isHorizontal = Math.abs(b) < 0.001 && Math.abs(c) < 0.001;
    if (!isHorizontal) {
      return [];
    }

    const fontSize = Math.max(1, item.height || Math.abs(d) || Math.abs(a));
    const boxHeight = Math.max(fontSize, item.height || fontSize);
    const descent = Math.max(1, boxHeight * 0.2);

    return [
      {
        id: buildTargetId(pageNumber, itemIndex),
        text,
        fontFamily: resolveFontFamily(item.fontName),
        x: e,
        y: f - descent,
        width: Math.max(1, item.width),
        height: boxHeight,
        baselineY: f,
        fontSize,
        confidence: item.dir && item.dir !== "ltr" ? "approximate" : "high",
      } satisfies ExistingTextTarget,
    ];
  });
}

export async function extractPageTextTargets(
  pdf: PDFDocumentProxy,
  pageNumber: number
): Promise<ExistingTextTarget[]> {
  const page = await pdf.getPage(pageNumber);
  const textContent = await page.getTextContent();
  console.log(`Extracted text content for page ${pageNumber}:`, textContent);
  return normalizeTextItemsToTargets(textContent.items, pageNumber);
}
