import { RoutingStatus, RejectionReason } from "./types";
import { MAX_CLIENT_FILE_SIZE } from "../constants";
import { validatePdfFile } from "./validation";

export interface RoutingDecision {
  status: RoutingStatus;
  reason?: RejectionReason;
  requiresServerAssistance: boolean;
  isValid: boolean;
}

/**
 * Higher-level routing logic to decide if a file is browser-safe or needs server assistance.
 */
export async function getRoutingDecision(file: File): Promise<RoutingDecision> {
  const validation = await validatePdfFile(file);
  
  // Re-check size against centralized constants from Plan 02-03
  if (file.size > MAX_CLIENT_FILE_SIZE) {
    return {
      status: "server_assisted_required",
      reason: "browser_limit_exceeded",
      requiresServerAssistance: true,
      isValid: true,
    };
  }

  const isServerAssisted = validation.status === "server_assisted_required" || 
                           validation.status === "unsupported_client_flow";
  
  const isValid = validation.status !== "invalid_file";

  return {
    status: validation.status,
    reason: validation.reason,
    requiresServerAssistance: isServerAssisted,
    isValid,
  };
}

/**
 * Checks if a session should be routed to server-assisted flow.
 */
export function shouldRouteToServerAssisted(status: RoutingStatus): boolean {
  return status === "server_assisted_required" || status === "unsupported_client_flow";
}
