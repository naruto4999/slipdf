import { RejectionReason, RoutingStatus } from "./types";

export interface UserMessage {
  heading: string;
  body: string;
  isError: boolean;
}

/**
 * Builds user-visible messaging for routing outcomes.
 * Follows 02-UI-SPEC.md for error state guidelines.
 */
export function getRoutingMessage(
  status: RoutingStatus,
  reason?: RejectionReason
): UserMessage {
  const defaultError = {
    heading: "This file can't be opened.",
    body: "Use a valid PDF within supported limits, or switch to the server-assisted path when prompted.",
    isError: true,
  };

  if (status === "browser_safe") {
    return {
      heading: "Ready to go",
      body: "This file is safe for browser-based editing.",
      isError: false,
    };
  }

  if (status === "invalid_file") {
    if (reason === "not_pdf") {
      return {
        heading: "Invalid File Type",
        body: "Only PDF files are supported in this phase. Please select a .pdf file.",
        isError: true,
      };
    }
    if (reason === "corrupted_pdf") {
      return {
        heading: "Corrupted PDF",
        body: "This PDF file appears to be corrupted or not in the correct format.",
        isError: true,
      };
    }
    return defaultError;
  }

  if (status === "server_assisted_required") {
    if (reason === "browser_limit_exceeded") {
      return {
        heading: "Large File Detected",
        body: "This file exceeds browser-safe performance limits. Switch to the server-assisted path for a better experience.",
        isError: false,
      };
    }
    return {
      heading: "Server Assistance Required",
      body: "This file needs server-side processing to handle safely.",
      isError: false,
    };
  }

  if (status === "unsupported_client_flow") {
    if (reason === "encrypted_pdf") {
      return {
        heading: "Encrypted PDF",
        body: "Encrypted or password-protected PDFs must be processed on the server.",
        isError: false,
      };
    }
    return {
      heading: "Unsupported Operation",
      body: "The requested operation for this file is not supported in the browser.",
      isError: false,
    };
  }

  return defaultError;
}
