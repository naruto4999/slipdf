"use client";

import React from "react";
import { 
  ChevronLeft, 
  ChevronRight, 
  Minus, 
  Plus, 
  Search,
  Maximize
} from "lucide-react";
import { cn } from "@/lib/utils";
import { PageJump } from "./page-jump";
import { zoomIn, zoomOut } from "@/lib/pdf/zoom";
import { nextPage, previousPage } from "@/lib/pdf/navigation";

interface PageToolbarProps {
  currentPage: number;
  totalPages: number;
  zoom: number;
  onPageChange: (page: number) => void;
  onZoomChange: (zoom: number) => void;
  className?: string;
}

export function PageToolbar({
  currentPage,
  totalPages,
  zoom,
  onPageChange,
  onZoomChange,
  className,
}: PageToolbarProps) {
  const handlePrevious = () => {
    onPageChange(previousPage(currentPage));
  };

  const handleNext = () => {
    onPageChange(nextPage(currentPage, totalPages));
  };

  const handleZoomOut = () => {
    onZoomChange(zoomOut(zoom));
  };

  const handleZoomIn = () => {
    onZoomChange(zoomIn(zoom));
  };

  return (
    <div className={cn(
      "flex items-center justify-between h-14 px-4 border-b bg-background shadow-sm",
      className
    )}>
      <div className="flex items-center gap-2">
        <button
          onClick={handlePrevious}
          disabled={currentPage <= 1}
          className="p-2 h-11 w-11 flex items-center justify-center rounded-md hover:bg-muted disabled:opacity-30 disabled:hover:bg-transparent"
          aria-label="Previous Page"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <PageJump 
          currentPage={currentPage} 
          totalPages={totalPages} 
          onPageChange={onPageChange} 
        />
        <button
          onClick={handleNext}
          disabled={currentPage >= totalPages}
          className="p-2 h-11 w-11 flex items-center justify-center rounded-md hover:bg-muted disabled:opacity-30 disabled:hover:bg-transparent"
          aria-label="Next Page"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={handleZoomOut}
          className="p-2 h-11 w-11 flex items-center justify-center rounded-md hover:bg-muted"
          aria-label="Zoom Out"
        >
          <Minus className="h-5 w-5" />
        </button>
        <span className="text-sm font-medium w-16 text-center">
          {Math.round(zoom * 100)}%
        </span>
        <button
          onClick={handleZoomIn}
          className="p-2 h-11 w-11 flex items-center justify-center rounded-md hover:bg-muted"
          aria-label="Zoom In"
        >
          <Plus className="h-5 w-5" />
        </button>
        <button
          onClick={() => onZoomChange(1.0)}
          className="p-2 h-11 w-11 flex items-center justify-center rounded-md hover:bg-muted"
          aria-label="Reset Zoom"
        >
          <Search className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
