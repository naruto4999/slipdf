import { PdfSession, StagingEntry, RejectionReason, RoutingStatus } from "./types";

export function bootstrapSession(
  accepted: StagingEntry[],
  rejected: { file: File; reason: RejectionReason }[]
): PdfSession {
  const kind = accepted.length === 1 ? "single_view" : "merge_staging";
  
  // Set the session's routing status
  let sessionRoutingStatus: RoutingStatus = "browser_safe";
  
  if (accepted.length === 1) {
    sessionRoutingStatus = accepted[0].status;
  } else if (accepted.length > 1) {
    // If any file in a multi-file session is not browser_safe, we might need a higher status
    const hasServerAssisted = accepted.some(e => e.status === "server_assisted_required" || e.status === "unsupported_client_flow");
    sessionRoutingStatus = hasServerAssisted ? "server_assisted_required" : "browser_safe";
  } else if (rejected.length > 0) {
    sessionRoutingStatus = "invalid_file";
  }

  return {
    id: crypto.randomUUID(),
    kind,
    accepted,
    rejected,
    activeFileId: kind === "single_view" ? accepted[0]?.id : undefined,
    routingStatus: sessionRoutingStatus,
  };
}
