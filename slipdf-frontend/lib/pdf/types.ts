export type RoutingStatus = 
  | "browser_safe" 
  | "invalid_file" 
  | "unsupported_client_flow" 
  | "server_assisted_required";

export type RejectionReason = 
  | "not_pdf"
  | "corrupted_pdf"
  | "encrypted_pdf"
  | "browser_limit_exceeded"
  | "unsupported_client_flow";

export interface StagingEntry {
  id: string;
  file: File;
  status: RoutingStatus;
  rejectionReason?: RejectionReason;
  order: number;
}

export interface IntakeResult {
  accepted: StagingEntry[];
  rejected: {
    file: File;
    reason: RejectionReason;
  }[];
}

export type SessionKind = "single_view" | "merge_staging";

export interface PdfSession {
  id: string;
  kind: SessionKind;
  accepted: StagingEntry[];
  rejected: {
    file: File;
    reason: RejectionReason;
  }[];
  activeFileId?: string;
  routingStatus: RoutingStatus;
}
