import {
  EditorPage,
  EditorSourceDocument,
  ExistingTextEdit,
  PdfAnnotation,
  PdfEditorState,
} from "@/lib/pdf/editor-types";

function normalizeRotation(rotation: number): number {
  const normalized = rotation % 360;
  return normalized < 0 ? normalized + 360 : normalized;
}

function dedupePageIds(pageIds: string[]): string[] {
  return Array.from(new Set(pageIds));
}

function resolveTargetPageIds(state: PdfEditorState): string[] {
  if (state.selectedPageIds.length > 0) {
    return state.selectedPageIds;
  }

  return state.activePageId ? [state.activePageId] : [];
}

function ensureActivePage(state: PdfEditorState): PdfEditorState {
  if (state.pages.length === 0) {
    return { ...state, activePageId: null, selectedPageIds: [] };
  }

  if (state.activePageId && state.pages.some((page) => page.id === state.activePageId)) {
    return state;
  }

  return { ...state, activePageId: state.pages[0].id };
}

export function createEditorState(sourceDocuments: EditorSourceDocument[]): PdfEditorState {
  const pages: EditorPage[] = [];

  for (const sourceDocument of sourceDocuments) {
    for (let index = 0; index < sourceDocument.pageCount; index += 1) {
      pages.push({
        id: `${sourceDocument.id}:${index}`,
        sourceDocumentId: sourceDocument.id,
        sourcePageIndex: index,
        label: `${sourceDocument.name} • Page ${index + 1}`,
        sourceName: sourceDocument.name,
        rotation: 0,
        annotations: [],
        textEdits: [],
      });
    }
  }

  return {
    pages,
    activePageId: pages[0]?.id ?? null,
    selectedPageIds: [],
    splitRangeText: "",
  };
}

export function getActivePage(state: PdfEditorState): EditorPage | null {
  if (!state.activePageId) {
    return null;
  }

  return state.pages.find((page) => page.id === state.activePageId) ?? null;
}

export function setActivePage(state: PdfEditorState, pageId: string): PdfEditorState {
  if (!state.pages.some((page) => page.id === pageId)) {
    return state;
  }

  return {
    ...state,
    activePageId: pageId,
  };
}

export function togglePageSelection(state: PdfEditorState, pageId: string): PdfEditorState {
  if (!state.pages.some((page) => page.id === pageId)) {
    return state;
  }

  const selectedPageIds = state.selectedPageIds.includes(pageId)
    ? state.selectedPageIds.filter((selectedId) => selectedId !== pageId)
    : [...state.selectedPageIds, pageId];

  return {
    ...state,
    selectedPageIds,
  };
}

export function clearSelection(state: PdfEditorState): PdfEditorState {
  return {
    ...state,
    selectedPageIds: [],
  };
}

export function selectAllPages(state: PdfEditorState): PdfEditorState {
  return {
    ...state,
    selectedPageIds: state.pages.map((page) => page.id),
  };
}

export function moveActivePage(state: PdfEditorState, direction: "up" | "down"): PdfEditorState {
  if (!state.activePageId) {
    return state;
  }

  const index = state.pages.findIndex((page) => page.id === state.activePageId);
  if (index === -1) {
    return state;
  }

  const targetIndex = direction === "up" ? index - 1 : index + 1;
  if (targetIndex < 0 || targetIndex >= state.pages.length) {
    return state;
  }

  const pages = [...state.pages];
  const [page] = pages.splice(index, 1);
  pages.splice(targetIndex, 0, page);

  return {
    ...state,
    pages,
  };
}

export function rotateTargetPages(state: PdfEditorState, delta: number): PdfEditorState {
  const targetPageIds = resolveTargetPageIds(state);
  if (targetPageIds.length === 0) {
    return state;
  }

  const pageIdSet = new Set(targetPageIds);

  return {
    ...state,
    pages: state.pages.map((page) =>
      pageIdSet.has(page.id)
        ? { ...page, rotation: normalizeRotation(page.rotation + delta) }
        : page
    ),
  };
}

export function deleteTargetPages(state: PdfEditorState): PdfEditorState {
  const targetPageIds = resolveTargetPageIds(state);
  if (targetPageIds.length === 0) {
    return state;
  }

  const pageIdSet = new Set(targetPageIds);
  const nextState: PdfEditorState = {
    ...state,
    pages: state.pages.filter((page) => !pageIdSet.has(page.id)),
    selectedPageIds: state.selectedPageIds.filter((pageId) => !pageIdSet.has(pageId)),
  };

  return ensureActivePage(nextState);
}

export function addAnnotationToActivePage(
  state: PdfEditorState,
  annotation: PdfAnnotation
): PdfEditorState {
  if (!state.activePageId) {
    return state;
  }

  return {
    ...state,
    pages: state.pages.map((page) =>
      page.id === state.activePageId
        ? { ...page, annotations: [...page.annotations, annotation] }
        : page
    ),
  };
}

export function removeLastAnnotationFromActivePage(state: PdfEditorState): PdfEditorState {
  if (!state.activePageId) {
    return state;
  }

  return {
    ...state,
    pages: state.pages.map((page) => {
      if (page.id !== state.activePageId || page.annotations.length === 0) {
        return page;
      }

      return {
        ...page,
        annotations: page.annotations.slice(0, -1),
      };
    }),
  };
}

export function upsertTextEditOnActivePage(
  state: PdfEditorState,
  textEdit: ExistingTextEdit
): PdfEditorState {
  if (!state.activePageId) {
    return state;
  }

  return {
    ...state,
    pages: state.pages.map((page) => {
      if (page.id !== state.activePageId) {
        return page;
      }

      const existingIndex = page.textEdits.findIndex((edit) => edit.id === textEdit.id);
      const normalizedText = textEdit.replacementText;

      if (normalizedText === textEdit.text) {
        return existingIndex === -1
          ? page
          : {
              ...page,
              textEdits: page.textEdits.filter((edit) => edit.id !== textEdit.id),
            };
      }

      if (existingIndex === -1) {
        return {
          ...page,
          textEdits: [...page.textEdits, textEdit],
        };
      }

      const textEdits = [...page.textEdits];
      textEdits[existingIndex] = textEdit;
      return {
        ...page,
        textEdits,
      };
    }),
  };
}

export function removeTextEditFromActivePage(state: PdfEditorState, textEditId: string): PdfEditorState {
  if (!state.activePageId) {
    return state;
  }

  return {
    ...state,
    pages: state.pages.map((page) =>
      page.id === state.activePageId
        ? { ...page, textEdits: page.textEdits.filter((edit) => edit.id !== textEditId) }
        : page
    ),
  };
}

export function updateSplitRangeText(state: PdfEditorState, splitRangeText: string): PdfEditorState {
  return {
    ...state,
    splitRangeText,
  };
}

export function replacePages(state: PdfEditorState, pages: EditorPage[]): PdfEditorState {
  return ensureActivePage({
    ...state,
    pages,
    selectedPageIds: dedupePageIds(state.selectedPageIds).filter((pageId) =>
      pages.some((page) => page.id === pageId)
    ),
  });
}
