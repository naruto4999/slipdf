"use client";

import React, { useState, useCallback } from "react";
import { StagingEntry, RejectionReason } from "@/lib/pdf/types";
import { processFileIntake, reorderEntries } from "@/lib/pdf/intake";
import { FileDropzone } from "./file-dropzone";
import { FilePickerButton } from "./file-picker-button";
import { StagingList } from "./staging-list";
import { ValidationSummary } from "./validation-summary";
import { cn } from "@/lib/utils";

interface IntakeSurfaceProps {
  onSessionStart: (entries: StagingEntry[], rejected: { file: File; reason: RejectionReason }[]) => void;
  className?: string;
}

export function IntakeSurface({ onSessionStart, className }: IntakeSurfaceProps) {
  const [entries, setEntries] = useState<StagingEntry[]>([]);
  const [rejected, setRejected] = useState<{ file: File; reason: RejectionReason }[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFiles = useCallback(async (files: File[]) => {
    setIsProcessing(true);
    const result = await processFileIntake(files, entries.length);
    
    setEntries(prev => [...prev, ...result.accepted]);
    setRejected(prev => [...prev, ...result.rejected]);
    setIsProcessing(false);
  }, [entries.length]);

  const removeEntry = (id: string) => {
    setEntries(prev => prev.filter(e => e.id !== id));
  };

  const moveUp = (id: string) => {
    setEntries(prev => reorderEntries(prev, id, "up"));
  };

  const moveDown = (id: string) => {
    setEntries(prev => reorderEntries(prev, id, "down"));
  };

  const dismissRejections = () => {
    setRejected([]);
  };

  const startSession = () => {
    if (entries.length > 0) {
      onSessionStart(entries, rejected);
    }
  };

  const hasFiles = entries.length > 0;

  return (
    <div className={cn("w-full max-w-4xl mx-auto p-4 md:p-8 space-y-8", className)}>
      {!hasFiles ? (
        <div className="flex flex-col items-center space-y-6">
          <FileDropzone onFilesDropped={handleFiles} className="w-full" />
          <div className="flex flex-col items-center space-y-4">
            <div className="flex items-center space-x-4 w-full">
              <div className="flex-grow border-t border-muted"></div>
              <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">OR</span>
              <div className="flex-grow border-t border-muted"></div>
            </div>
            <FilePickerButton onFilesSelected={handleFiles} label="Choose PDF files" />
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <h2 className="text-xl font-semibold">Staged Files ({entries.length})</h2>
            <div className="flex items-center space-x-2">
              <FilePickerButton 
                onFilesSelected={handleFiles} 
                label="Add more" 
                className="bg-secondary text-secondary-foreground hover:bg-secondary/80" 
              />
              <button
                onClick={startSession}
                className="bg-primary text-primary-foreground px-6 py-2 rounded-md font-medium hover:bg-primary/90 transition-colors"
              >
                Proceed
              </button>
            </div>
          </div>

          <StagingList 
            entries={entries} 
            onRemove={removeEntry} 
            onMoveUp={moveUp} 
            onMoveDown={moveDown} 
          />
          
          <FileDropzone onFilesDropped={handleFiles} isStaging={true} />
        </div>
      )}

      {rejected.length > 0 && (
        <ValidationSummary rejected={rejected} onDismiss={dismissRejections} />
      )}

      {isProcessing && (
        <div className="fixed inset-0 bg-background/50 flex items-center justify-center z-50">
          <div className="bg-card p-4 rounded-lg border shadow-lg flex items-center space-x-3">
            <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
            <p className="text-sm font-medium">Validating files...</p>
          </div>
        </div>
      )}
    </div>
  );
}
