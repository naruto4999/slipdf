import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/pdf/rendering", () => ({
  loadPdfFromBytes: vi.fn(async (bytes: Uint8Array) => {
    bytes.fill(0);

    return {
      numPages: 1,
    };
  }),
}));

import { loadEditorDocuments } from "@/lib/pdf/editor-loader";

describe("loadEditorDocuments", () => {
  it("preserves source bytes when rendering consumes its input", async () => {
    const file = new File(["%PDF-1.4\nhello"], "sample.pdf", { type: "application/pdf" });

    const [loaded] = await loadEditorDocuments([
      {
        id: "doc-1",
        file,
        status: "browser_safe",
        order: 0,
      },
    ]);

    expect(loaded?.source.bytes[0]).toBe(0x25);
    expect(new TextDecoder().decode(loaded?.source.bytes.slice(0, 5))).toBe("%PDF-");
  });
});
