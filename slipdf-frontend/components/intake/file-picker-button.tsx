"use client";

import React, { useRef } from "react";
import { cn } from "@/lib/utils";

interface FilePickerButtonProps {
  onFilesSelected: (files: File[]) => void;
  className?: string;
  label?: string;
  multiple?: boolean;
}

export function FilePickerButton({
  onFilesSelected,
  className,
  label = "Choose PDF files",
  multiple = true,
}: FilePickerButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleClick = () => {
    inputRef.current?.click();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFilesSelected(Array.from(e.target.files));
      // Reset input so the same file can be picked again if needed
      e.target.value = "";
    }
  };

  return (
    <div className={cn("inline-block", className)}>
      <input
        type="file"
        ref={inputRef}
        onChange={handleChange}
        accept="application/pdf"
        multiple={multiple}
        className="hidden"
        aria-hidden="true"
      />
      <button
        onClick={handleClick}
        className={cn(
          "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
          "bg-primary text-primary-foreground shadow hover:bg-primary/90",
          "h-10 px-8 py-2 cursor-pointer"
        )}
      >
        {label}
      </button>
    </div>
  );
}
