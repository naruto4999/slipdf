import { PdfSession, StagingEntry, RejectionReason } from "./types";

export function bootstrapSession(
  accepted: StagingEntry[],
  rejected: { file: File; reason: RejectionReason }[]
): PdfSession {
  const kind = accepted.length === 1 ? "single_view" : "merge_staging";
  
  return {
    id: crypto.randomUUID(),
    kind,
    accepted,
    rejected,
    activeFileId: kind === "single_view" ? accepted[0].id : undefined,
    routingStatus: accepted.length > 0 ? "browser_safe" : "invalid_file",
  };
}
