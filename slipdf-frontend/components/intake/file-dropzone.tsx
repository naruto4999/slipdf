"use client";

import React, { useState, useCallback } from "react";
import { cn } from "@/lib/utils";
import { Upload } from "lucide-react";

interface FileDropzoneProps {
  onFilesDropped: (files: File[]) => void;
  className?: string;
  isStaging?: boolean;
}

export function FileDropzone({
  onFilesDropped,
  className,
  isStaging = false,
}: FileDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        onFilesDropped(Array.from(e.dataTransfer.files));
      }
    },
    [onFilesDropped]
  );

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        "flex flex-col items-center justify-center border-2 border-dashed rounded-lg transition-all cursor-default select-none",
        isDragging
          ? "border-accent bg-accent/10"
          : "border-muted-foreground/20 hover:border-muted-foreground/50",
        isStaging ? "p-4 min-h-[100px]" : "p-12 min-h-[300px]",
        className
      )}
    >
      <div className="flex flex-col items-center justify-center space-y-4 text-center">
        {!isStaging && (
          <div className="bg-secondary p-3 rounded-full">
            <Upload className="w-8 h-8 text-primary" />
          </div>
        )}
        <div className="flex flex-col space-y-2">
          <p className={cn("font-medium", isStaging ? "text-sm" : "text-lg text-foreground")}>
            {isDragging ? "Drop to upload" : isStaging ? "Drag more files here" : "Drop a PDF to get started"}
          </p>
          {!isStaging && !isDragging && (
            <p className="text-sm text-muted-foreground max-w-sm">
              Drag a PDF here or use the button below. Slipdf validates each file before opening it.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
