import { describe, expect, it } from "vitest";
import {
  addAnnotationToActivePage,
  createEditorState,
  deleteTargetPages,
  moveActivePage,
  removeLastAnnotationFromActivePage,
  rotateTargetPages,
  selectAllPages,
  setActivePage,
  togglePageSelection,
  updateSplitRangeText,
} from "../editor-state";
import type { EditorSourceDocument } from "../editor-types";

const sourceDocuments: EditorSourceDocument[] = [
  {
    id: "doc-a",
    name: "alpha.pdf",
    bytes: new Uint8Array([1]),
    pageCount: 2,
  },
  {
    id: "doc-b",
    name: "beta.pdf",
    bytes: new Uint8Array([2]),
    pageCount: 1,
  },
];

describe("editor state", () => {
  it("builds a merged page model across source documents", () => {
    const state = createEditorState(sourceDocuments);

    expect(state.pages).toHaveLength(3);
    expect(state.activePageId).toBe("doc-a:0");
    expect(state.pages.map((page) => page.label)).toEqual([
      "alpha.pdf • Page 1",
      "alpha.pdf • Page 2",
      "beta.pdf • Page 1",
    ]);
  });

  it("reorders the active page in the composed page list", () => {
    const initial = createEditorState(sourceDocuments);
    const activeSecondPage = setActivePage(initial, "doc-a:1");
    const moved = moveActivePage(activeSecondPage, "down");

    expect(moved.pages.map((page) => page.id)).toEqual(["doc-a:0", "doc-b:0", "doc-a:1"]);
  });

  it("rotates selected pages and falls back to the active page", () => {
    const initial = createEditorState(sourceDocuments);
    const selected = togglePageSelection(togglePageSelection(initial, "doc-a:0"), "doc-b:0");
    const rotatedSelection = rotateTargetPages(selected, 90);

    expect(rotatedSelection.pages.map((page) => page.rotation)).toEqual([90, 0, 90]);

    const activeSecondPage = setActivePage(initial, "doc-a:1");
    const rotatedActive = rotateTargetPages(activeSecondPage, -90);

    expect(rotatedActive.pages.map((page) => page.rotation)).toEqual([0, 270, 0]);
  });

  it("deletes selected pages and keeps a valid active page", () => {
    const initial = createEditorState(sourceDocuments);
    const reduced = deleteTargetPages(selectAllPages(initial));

    expect(reduced.pages).toHaveLength(0);
    expect(reduced.activePageId).toBeNull();
  });

  it("adds and removes active-page annotations", () => {
    const initial = createEditorState(sourceDocuments);
    const annotated = addAnnotationToActivePage(initial, {
      id: "note-1",
      kind: "text",
      x: 10,
      y: 12,
      text: "Hello",
      size: 16,
      color: "black",
    });

    expect(annotated.pages[0]?.annotations).toHaveLength(1);
    expect(removeLastAnnotationFromActivePage(annotated).pages[0]?.annotations).toHaveLength(0);
  });

  it("tracks split range text", () => {
    const initial = createEditorState(sourceDocuments);

    expect(updateSplitRangeText(initial, "1-2, 3").splitRangeText).toBe("1-2, 3");
  });
});
