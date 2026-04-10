"use client";

import React from "react";
import { StagingEntry } from "@/lib/pdf/types";
import { cn } from "@/lib/utils";
import { ChevronUp, ChevronDown, Trash2, FileText, AlertCircle } from "lucide-react";

interface StagingListProps {
  entries: StagingEntry[];
  onRemove: (id: string) => void;
  onMoveUp: (id: string) => void;
  onMoveDown: (id: string) => void;
  className?: string;
}

export function StagingList({
  entries,
  onRemove,
  onMoveUp,
  onMoveDown,
  className,
}: StagingListProps) {
  const sortedEntries = [...entries].sort((a, b) => a.order - b.order);

  return (
    <div className={cn("flex flex-col space-y-2", className)}>
      {sortedEntries.map((entry, index) => (
        <div
          key={entry.id}
          className="flex items-center justify-between p-3 bg-secondary rounded-md border border-border"
        >
          <div className="flex items-center space-x-3 min-w-0">
            <div className="flex-shrink-0 bg-muted p-2 rounded">
              <FileText className="w-5 h-5 text-muted-foreground" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium truncate max-w-[200px] md:max-w-md">
                {entry.file.name}
              </p>
              <div className="flex items-center text-xs text-muted-foreground">
                <span>{(entry.file.size / (1024 * 1024)).toFixed(2)} MB</span>
                {entry.status !== "browser_safe" && (
                  <span className="ml-2 flex items-center text-destructive">
                    <AlertCircle className="w-3 h-3 mr-1" />
                    Validation needed
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-1">
            <button
              onClick={() => onMoveUp(entry.id)}
              disabled={index === 0}
              className="p-1 text-muted-foreground hover:text-foreground disabled:opacity-30 disabled:pointer-events-none"
              aria-label="Move Up"
            >
              <ChevronUp className="w-5 h-5" />
            </button>
            <button
              onClick={() => onMoveDown(entry.id)}
              disabled={index === sortedEntries.length - 1}
              className="p-1 text-muted-foreground hover:text-foreground disabled:opacity-30 disabled:pointer-events-none"
              aria-label="Move Down"
            >
              <ChevronDown className="w-5 h-5" />
            </button>
            <button
              onClick={() => onRemove(entry.id)}
              className="p-1 ml-2 text-destructive hover:bg-destructive/10 rounded transition-colors"
              aria-label="Remove"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
