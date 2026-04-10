"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface ThumbnailRailProps {
  pageCount: number;
  currentPage: number;
  onPageChange: (page: number) => void;
  className?: string;
}

export function ThumbnailRail({
  pageCount,
  currentPage,
  onPageChange,
  className,
}: ThumbnailRailProps) {
  return (
    <div className={cn(
      "w-48 border-r bg-muted/30 overflow-y-auto p-4 flex flex-col gap-4",
      className
    )}>
      {Array.from({ length: pageCount }, (_, i) => i + 1).map((page) => (
        <button
          key={page}
          onClick={() => onPageChange(page)}
          className={cn(
            "group relative flex flex-col items-center gap-2 p-2 rounded-md transition-all",
            "hover:bg-accent/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
            currentPage === page ? "bg-accent/20 ring-1 ring-accent" : "bg-background shadow-sm"
          )}
          aria-label={`Go to page ${page}`}
          aria-current={currentPage === page ? "page" : undefined}
        >
          {/* Placeholder for actual thumbnail rendering which can be heavy */}
          <div className="aspect-[3/4] w-full bg-muted flex items-center justify-center rounded border border-border group-hover:border-accent/50">
            <span className="text-2xl font-bold text-muted-foreground/30">{page}</span>
          </div>
          <span className={cn(
            "text-xs font-medium",
            currentPage === page ? "text-accent" : "text-muted-foreground"
          )}>
            Page {page}
          </span>
        </button>
      ))}
    </div>
  );
}
