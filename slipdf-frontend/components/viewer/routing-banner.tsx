"use client";

import React from "react";
import Link from "next/link";
import { AlertCircle, CloudUpload, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { RoutingStatus } from "@/lib/pdf/types";
import { getRoutingMessage } from "@/lib/pdf/messages";

interface RoutingBannerProps {
  status: RoutingStatus;
  onDismiss?: () => void;
  className?: string;
}

/**
 * In-viewer fallback notice for files that can benefit from server assistance.
 * This can appear if the current session hits a browser limit after starting.
 */
export function RoutingBanner({
  status,
  onDismiss,
  className,
}: RoutingBannerProps) {
  // Only show if it's a server-assisted state (browser_safe and invalid shouldn't show this banner)
  if (status !== "server_assisted_required" && status !== "unsupported_client_flow") {
    return null;
  }

  const message = getRoutingMessage(status);

  return (
    <div
      className={cn(
        "bg-primary text-primary-foreground py-2 px-4 md:px-8 flex items-center justify-between shadow-md",
        className
      )}
    >
      <div className="flex items-center space-x-3">
        <AlertCircle className="w-4 h-4 text-primary-foreground shrink-0" />
        <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-4">
          <p className="text-xs font-bold uppercase tracking-widest">{message.heading}</p>
          <p className="text-[10px] md:text-xs opacity-90">{message.body}</p>
        </div>
      </div>

      <div className="flex items-center space-x-4">
        <Link 
          href="/server-assisted"
          className="text-xs font-bold flex items-center bg-primary-foreground text-primary px-3 py-1 rounded-sm hover:opacity-90 transition-opacity"
        >
          <CloudUpload className="w-3 h-3 mr-2" />
          Switch to Server
        </Link>
        {onDismiss && (
          <button 
            onClick={onDismiss}
            className="p-1 hover:bg-primary-foreground/10 rounded-full"
            aria-label="Dismiss"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
