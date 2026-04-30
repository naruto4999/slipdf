export interface EditorSourceDocument {
  id: string;
  name: string;
  bytes: Uint8Array;
  pageCount: number;
}

export interface HighlightAnnotation {
  id: string;
  kind: "highlight";
  x: number;
  y: number;
  width: number;
  height: number;
  color: "yellow";
}

export interface UnderlineAnnotation {
  id: string;
  kind: "underline";
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  color: "red";
}

export interface InkAnnotation {
  id: string;
  kind: "ink";
  points: Array<{ x: number; y: number }>;
  color: "blue";
}

export interface TextAnnotation {
  id: string;
  kind: "text";
  x: number;
  y: number;
  text: string;
  size: number;
  color: "black";
}

export type ExistingTextConfidence = "high" | "approximate";

export interface ExistingTextTarget {
  id: string;
  text: string;
  fontFamily: string;
  x: number;
  y: number;
  width: number;
  height: number;
  baselineY: number;
  fontSize: number;
  confidence: ExistingTextConfidence;
}

export interface ExistingTextEdit extends ExistingTextTarget {
  replacementText: string;
}

export type PdfAnnotation =
  | HighlightAnnotation
  | UnderlineAnnotation
  | InkAnnotation
  | TextAnnotation;

export interface EditorPage {
  id: string;
  sourceDocumentId: string;
  sourcePageIndex: number;
  label: string;
  sourceName: string;
  rotation: number;
  annotations: PdfAnnotation[];
  textEdits: ExistingTextEdit[];
}

export interface PdfEditorState {
  pages: EditorPage[];
  activePageId: string | null;
  selectedPageIds: string[];
  splitRangeText: string;
}

export type AnnotationTool = "idle" | "highlight" | "underline" | "ink" | "text" | "existing-text";
