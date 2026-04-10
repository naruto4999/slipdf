import { describe, it, expect } from "vitest";
import { bootstrapSession } from "../session";
import { StagingEntry } from "../types";

describe("bootstrapSession", () => {
  it("boots a single_view session for one valid file", () => {
    const accepted: StagingEntry[] = [
      { id: "1", file: new File([], "one.pdf"), status: "browser_safe", order: 0 }
    ];
    const session = bootstrapSession(accepted, []);
    
    expect(session.kind).toBe("single_view");
    expect(session.activeFileId).toBe("1");
    expect(session.accepted).toHaveLength(1);
    expect(session.routingStatus).toBe("browser_safe");
  });

  it("boots a merge_staging session for multiple valid files", () => {
    const accepted: StagingEntry[] = [
      { id: "1", file: new File([], "one.pdf"), status: "browser_safe", order: 0 },
      { id: "2", file: new File([], "two.pdf"), status: "browser_safe", order: 1 }
    ];
    const session = bootstrapSession(accepted, []);
    
    expect(session.kind).toBe("merge_staging");
    expect(session.activeFileId).toBeUndefined();
    expect(session.accepted).toHaveLength(2);
    expect(session.routingStatus).toBe("browser_safe");
  });

  it("preserves rejected files in the session", () => {
    const accepted: StagingEntry[] = [
      { id: "1", file: new File([], "one.pdf"), status: "browser_safe", order: 0 }
    ];
    const rejected = [
      { file: new File([], "bad.pdf"), reason: "corrupted_pdf" as const }
    ];
    const session = bootstrapSession(accepted, rejected);
    
    expect(session.accepted).toHaveLength(1);
    expect(session.rejected).toHaveLength(1);
    expect(session.rejected[0].reason).toBe("corrupted_pdf");
  });

  it("sets invalid_file status if no files were accepted", () => {
    const session = bootstrapSession([], [{ file: new File([], "bad.pdf"), reason: "corrupted_pdf" as const }]);
    expect(session.routingStatus).toBe("invalid_file");
  });
});
