import { RejectionReason, RoutingStatus } from "./types";

const MAX_BROWSER_SIZE_BYTES = 50 * 1024 * 1024; // 50MB

export interface ValidationResult {
  status: RoutingStatus;
  reason?: RejectionReason;
}

export async function validatePdfFile(file: File): Promise<ValidationResult> {
  // 1. Basic Type Check
  if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
    return { status: "invalid_file", reason: "not_pdf" };
  }

  // 2. Size Check (Browser Limits)
  if (file.size > MAX_BROWSER_SIZE_BYTES) {
    return { status: "server_assisted_required", reason: "browser_limit_exceeded" };
  }

  // 3. Basic PDF Signature Check (Magic Bytes)
  try {
    const buffer = await file.slice(0, 1024).arrayBuffer();
    const bytes = new Uint8Array(buffer);
    const header = new TextDecoder().decode(bytes.slice(0, 5));
    
    if (header !== "%PDF-") {
      return { status: "invalid_file", reason: "corrupted_pdf" };
    }

    // 4. Encrypted Check (Heuristic)
    const content = new TextDecoder().decode(bytes);
    if (content.includes("/Encrypt")) {
      return { status: "unsupported_client_flow", reason: "encrypted_pdf" };
    }
    
  } catch (err) {
    return { status: "invalid_file", reason: "corrupted_pdf" };
  }

  // Default: Browser Safe
  return { status: "browser_safe" };
}
