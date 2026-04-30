import { describe, expect, it } from "vitest";
import { normalizeTextItemsToTargets } from "../text-targets";

describe("normalizeTextItemsToTargets", () => {
  it("converts horizontal text items into editable targets", () => {
    const targets = normalizeTextItemsToTargets([
      {
        str: "Vaultiscan",
        width: 96,
        height: 18,
        dir: "ltr",
        fontName: "Helvetica-Bold",
        transform: [18, 0, 0, 18, 48, 120],
      },
    ], 1);

    expect(targets).toHaveLength(1);
    expect(targets[0]).toEqual(expect.objectContaining({
      id: "page-1-text-0",
      text: "Vaultiscan",
      fontFamily: "Arial, Helvetica, sans-serif",
      x: 48,
      width: 96,
      height: 18,
      baselineY: 120,
      fontSize: 18,
      confidence: "high",
    }));
  });

  it("drops whitespace-only and rotated text items from the v1 target set", () => {
    const targets = normalizeTextItemsToTargets([
      {
        str: "   ",
        width: 20,
        height: 10,
        dir: "ltr",
        fontName: "Helvetica",
        transform: [10, 0, 0, 10, 0, 0],
      },
      {
        str: "Rotated",
        width: 42,
        height: 12,
        dir: "ltr",
        fontName: "Helvetica",
        transform: [0, 12, -12, 0, 20, 20],
      },
    ], 2);

    expect(targets).toEqual([]);
  });

  it("marks non-ltr text as approximate instead of dropping it", () => {
    const targets = normalizeTextItemsToTargets([
      {
        str: "Bonjour",
        width: 54,
        height: 12,
        dir: "ttb",
        fontName: "Times-Roman",
        transform: [12, 0, 0, 12, 16, 24],
      },
    ], 3);

    expect(targets[0]?.confidence).toBe("approximate");
  });
});
