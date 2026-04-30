import { afterEach, describe, expect, it, vi } from "vitest";
import { downloadPdf, applyExistingTextEditsToPage } from "../lib/pdf/editor-export";

describe("downloadPdf", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("defers object URL cleanup until after the click task", () => {
    const click = vi.fn();
    const remove = vi.fn();
    const anchor = { href: "", download: "", click, remove };
    const appendChild = vi.fn();
    const createElement = vi.fn(() => anchor);
    const createObjectURL = vi.fn(() => "blob:test-url");
    const revokeObjectURL = vi.fn();
    const timeoutCallbacks: Array<() => void> = [];

    vi.stubGlobal("document", {
      createElement,
      body: { appendChild },
    });
    vi.stubGlobal("window", {
      setTimeout: vi.fn((callback: () => void) => {
        timeoutCallbacks.push(callback);
        return 1;
      }),
    });
    vi.stubGlobal("URL", {
      createObjectURL,
      revokeObjectURL,
    });

    downloadPdf(new Uint8Array([1, 2, 3]), "edited.pdf");

    expect(createObjectURL).toHaveBeenCalledTimes(1);
    expect(createElement).toHaveBeenCalledWith("a");
    expect(anchor.href).toBe("blob:test-url");
    expect(anchor.download).toBe("edited.pdf");
    expect(appendChild).toHaveBeenCalledWith(anchor);
    expect(click).toHaveBeenCalledTimes(1);
    expect(remove).toHaveBeenCalledTimes(1);
    expect(revokeObjectURL).not.toHaveBeenCalled();

    expect(timeoutCallbacks).toHaveLength(1);
    timeoutCallbacks[0]?.();
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:test-url");
  });
});

describe("applyExistingTextEditsToPage", () => {
  it("whiteouts the original bounds and redraws replacement text", () => {
    const drawRectangle = vi.fn();
    const drawText = vi.fn();
    const page = {
      drawRectangle,
      drawText,
    };
    const font = {};

    applyExistingTextEditsToPage(page as never, [
      {
        id: "target-1",
        text: "Original",
        replacementText: "Updated",
        fontFamily: "Arial, Helvetica, sans-serif",
        x: 10,
        y: 20,
        width: 100,
        height: 18,
        baselineY: 34,
        fontSize: 14,
        confidence: "high",
      },
    ], font as never);

    expect(drawRectangle).toHaveBeenCalledTimes(1);
    expect(drawRectangle).toHaveBeenCalledWith(expect.objectContaining({
      x: 10,
      y: 20,
      width: 100,
      height: 18,
    }));
    expect(drawText).toHaveBeenCalledTimes(1);
    expect(drawText).toHaveBeenCalledWith("Updated", expect.objectContaining({
      x: 10,
      size: 14,
      font,
    }));
  });

  it("supports blank replacements by only masking the original text", () => {
    const drawRectangle = vi.fn();
    const drawText = vi.fn();
    const page = {
      drawRectangle,
      drawText,
    };

    applyExistingTextEditsToPage(page as never, [
      {
        id: "target-2",
        text: "Erase me",
        replacementText: "",
        fontFamily: "Arial, Helvetica, sans-serif",
        x: 8,
        y: 16,
        width: 44,
        height: 12,
        baselineY: 26,
        fontSize: 10,
        confidence: "approximate",
      },
    ], {} as never);

    expect(drawRectangle).toHaveBeenCalledTimes(1);
    expect(drawText).not.toHaveBeenCalled();
  });
});
