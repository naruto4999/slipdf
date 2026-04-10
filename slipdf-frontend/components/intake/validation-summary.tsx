"use client";

import React from "react";
import { RejectionReason } from "@/lib/pdf/types";
import { cn } from "@/lib/utils";
import { AlertTriangle, X } from "lucide-react";

interface RejectedFile {
  file: File;
  reason: RejectionReason;
}

interface ValidationSummaryProps {
  rejected: RejectedFile[];
  onDismiss?: () => void;
  className?: string;
}

const REJECTION_MESSAGES: Record<RejectionReason, string> = {
  not_pdf: "Not a PDF file.",
  corrupted_pdf: "This PDF appears to be corrupted.",
  encrypted_pdf: "This file is password protected and cannot be processed in the browser.",
  browser_limit_exceeded: "File exceeds browser processing limits (max 50MB recommended).",
  unsupported_client_flow: "This specific PDF structure is not supported for client-side editing.",
};

export function ValidationSummary({
  rejected,
  onDismiss,
  className,
}: ValidationSummaryProps) {
  if (rejected.length === 0) return null;

  return (
    <div
      className={cn(
        "bg-destructive/10 border border-destructive/20 rounded-lg p-4 mb-6",
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-3">
          <AlertTriangle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="text-sm font-semibold text-destructive">
              {rejected.length} {rejected.length === 1 ? "file" : "files"} could not be added
            </h4>
            <ul className="space-y-1">
              {rejected.map((item, idx) => (
                <li key={idx} className="text-sm text-destructive/80 flex flex-col">
                  <span className="font-medium">{item.file.name}</span>
                  <span className="text-xs">{REJECTION_MESSAGES[item.reason]}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        {onDismiss && (
          <button
            onClick={onDismiss}
            className="p-1 text-destructive/50 hover:text-destructive transition-colors"
            aria-label="Dismiss"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
