import { describe, expect, it } from "vitest";
import { parsePageRangeInput } from "../page-ranges";

describe("parsePageRangeInput", () => {
  it("parses individual pages and ranges into zero-based indexes", () => {
    expect(parsePageRangeInput("1, 3-4, 2", 5)).toEqual([0, 1, 2, 3]);
  });

  it("rejects empty values", () => {
    expect(() => parsePageRangeInput("   ", 5)).toThrow("Enter one or more page numbers or ranges.");
  });

  it("rejects invalid or out-of-bounds ranges", () => {
    expect(() => parsePageRangeInput("4-2", 5)).toThrow("Invalid range: 4-2");
    expect(() => parsePageRangeInput("6", 5)).toThrow("Page exceeds document length: 6");
  });
});
