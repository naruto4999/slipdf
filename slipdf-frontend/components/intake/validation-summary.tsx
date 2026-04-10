"use client";

import React from "react";
import { RejectionReason, RoutingStatus } from "@/lib/pdf/types";
import { getRoutingMessage } from "@/lib/pdf/messages";
import { cn } from "@/lib/utils";
import { AlertCircle, AlertTriangle, X } from "lucide-react";

interface RejectedFile {
  file: File;
  reason: RejectionReason;
  status?: RoutingStatus;
}

interface ValidationSummaryProps {
  rejected: RejectedFile[];
  onDismiss?: () => void;
  className?: string;
}

export function ValidationSummary({
  rejected,
  onDismiss,
  className,
}: ValidationSummaryProps) {
  if (rejected.length === 0) return null;

  // Check if all rejections are actually "guidance" (server_assisted) rather than "errors" (invalid)
  const allGuidance = rejected.every(item => {
    const status = item.status || (item.reason === "browser_limit_exceeded" || item.reason === "encrypted_pdf" ? "server_assisted_required" : "invalid_file");
    return !getRoutingMessage(status as RoutingStatus, item.reason).isError;
  });

  const bgColor = allGuidance ? "bg-primary/10 border-primary/20" : "bg-destructive/10 border-destructive/20";
  const textColor = allGuidance ? "text-primary" : "text-destructive";
  const Icon = allGuidance ? AlertCircle : AlertTriangle;

  return (
    <div
      className={cn(
        "border rounded-lg p-4 mb-6",
        bgColor,
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-3">
          <Icon className={cn("w-5 h-5 flex-shrink-0 mt-0.5", textColor)} />
          <div className="space-y-1">
            <h4 className={cn("text-sm font-semibold", textColor)}>
              {rejected.length} {rejected.length === 1 ? "file" : "files"} {allGuidance ? "need attention" : "could not be added"}
            </h4>
            <ul className="space-y-3">
              {rejected.map((item, idx) => {
                const status = item.status || (item.reason === "browser_limit_exceeded" || item.reason === "encrypted_pdf" ? "server_assisted_required" : "invalid_file");
                const message = getRoutingMessage(status as RoutingStatus, item.reason);
                return (
                  <li key={idx} className="flex flex-col">
                    <span className={cn("text-sm font-medium", textColor)}>{item.file.name}</span>
                    <span className={cn("text-xs opacity-80", textColor)}>{message.heading}: {message.body}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
        {onDismiss && (
          <button
            onClick={onDismiss}
            className={cn("p-1 transition-colors opacity-50 hover:opacity-100", textColor)}
            aria-label="Dismiss"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
