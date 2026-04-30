import { afterEach, describe, expect, it, vi } from "vitest";
import { downloadPdf } from "../lib/pdf/editor-export";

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
