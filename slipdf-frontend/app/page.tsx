"use client";

import { useState } from "react";
import { IntakeSurface } from "@/components/intake/intake-surface";
import { PdfSession, StagingEntry, RejectionReason } from "@/lib/pdf/types";
import { bootstrapSession } from "@/lib/pdf/session";

export default function HomePage() {
  const [session, setSession] = useState<PdfSession | null>(null);

  const handleSessionStart = (
    accepted: StagingEntry[],
    rejected: { file: File; reason: RejectionReason }[]
  ) => {
    const newSession = bootstrapSession(accepted, rejected);
    setSession(newSession);
  };

  const handleReset = () => {
    setSession(null);
  };

  if (!session) {
    return (
      <main className="min-h-screen bg-background flex flex-col items-center py-12 px-4">
        <header className="mb-12 text-center space-y-2">
          <h1 className="text-4xl font-bold tracking-tight">Slipdf</h1>
          <p className="text-muted-foreground text-lg">
            Browser-first PDF editing without the usual friction.
          </p>
        </header>
        <IntakeSurface onSessionStart={handleSessionStart} />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background flex flex-col">
      <header className="h-16 border-b flex items-center justify-between px-6 bg-card">
        <div className="flex items-center space-x-4">
          <h1 className="text-xl font-bold tracking-tight">Slipdf</h1>
          <div className="h-4 w-[1px] bg-border mx-2"></div>
          <span className="text-sm font-medium text-muted-foreground">
            {session.kind === "single_view" ? "Viewing PDF" : "Merge Staging"}
          </span>
        </div>
        <button
          onClick={handleReset}
          className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          New Session
        </button>
      </header>
      
      <div className="flex-grow flex items-center justify-center p-8">
        <div className="max-w-md w-full text-center space-y-4">
          <div className="bg-secondary p-8 rounded-lg border border-border">
            <h2 className="text-lg font-semibold mb-2">
              {session.kind === "single_view" 
                ? "Document Ready" 
                : `${session.accepted.length} Files Ready to Merge`}
            </h2>
            <p className="text-sm text-muted-foreground">
              {session.kind === "single_view"
                ? `Opened "${session.accepted[0].file.name}" for viewing.`
                : "The files have been staged and are ready for merging or reordering."}
            </p>
          </div>
          <p className="text-xs text-muted-foreground italic">
            Viewer and editing tools are coming in the next phase.
          </p>
        </div>
      </div>
    </main>
  );
}
