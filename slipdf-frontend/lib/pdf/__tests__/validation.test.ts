import { describe, it, expect, vi } from "vitest";
import { validatePdfFile } from "../validation";

describe("validatePdfFile", () => {
  it("rejects files that are not PDFs", async () => {
    const file = new File(["not a pdf"], "image.png", { type: "image/png" });
    const result = await validatePdfFile(file);
    expect(result.status).toBe("invalid_file");
    expect(result.reason).toBe("not_pdf");
  });

  it("rejects oversized files", async () => {
    const file = new File(["too large"], "large.pdf", { type: "application/pdf" });
    Object.defineProperty(file, 'size', { value: 60 * 1024 * 1024 }); // 60MB
    const result = await validatePdfFile(file);
    expect(result.status).toBe("server_assisted_required");
    expect(result.reason).toBe("browser_limit_exceeded");
  });

  it("rejects files without PDF header", async () => {
    const file = new File(["NOT%PDF-1.4 but some other stuff"], "fake.pdf", { type: "application/pdf" });
    const result = await validatePdfFile(file);
    expect(result.status).toBe("invalid_file");
    expect(result.reason).toBe("corrupted_pdf");
  });

  it("detects encrypted files", async () => {
    const content = "%PDF-1.4 some content /Encrypt some more";
    const file = new File([content], "encrypted.pdf", { type: "application/pdf" });
    const result = await validatePdfFile(file);
    expect(result.status).toBe("unsupported_client_flow");
    expect(result.reason).toBe("encrypted_pdf");
  });

  it("accepts valid PDF files within limits", async () => {
    const content = "%PDF-1.4 some normal content here";
    const file = new File([content], "valid.pdf", { type: "application/pdf" });
    const result = await validatePdfFile(file);
    expect(result.status).toBe("browser_safe");
    expect(result.reason).toBeUndefined();
  });
});
