"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { IntakeSurface } from "@/components/intake/intake-surface";
import { PdfSession, StagingEntry, RejectionReason } from "@/lib/pdf/types";
import { bootstrapSession } from "@/lib/pdf/session";

const ViewerShell = dynamic(
  () => import("@/components/viewer/viewer-shell").then((mod) => mod.ViewerShell),
  { ssr: false }
);

export default function HomePage() {
  const [session, setSession] = useState<PdfSession | null>(null);
  const router = useRouter();

  // Watch for session changes and route if needed
  useEffect(() => {
    if (session?.routingStatus === "server_assisted_required" || session?.routingStatus === "unsupported_client_flow") {
      // In a real app, you might want to wait for the user to click something, 
      // but for this plan we'll assume navigation is the path.
      // However, we still want to show the viewer for single_view if it's borderline,
      // but if bootstrapSession set it to server_assisted_required for a single file,
      // that file is too big to even try rendering in this phase.
      if (session.kind === "single_view") {
        router.push("/server-assisted");
      }
    }
  }, [session, router]);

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
    <main className="min-h-screen bg-background flex flex-col overflow-hidden">
      <header className="h-16 border-b flex items-center justify-between px-6 bg-card shrink-0">
        <div className="flex items-center space-x-4">
          <h1 className="text-xl font-bold tracking-tight">Slipdf</h1>
          <div className="h-4 w-[1px] bg-border mx-2"></div>
          <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
            {session.kind === "single_view" ? "Viewer" : "Merge Staging"}
          </span>
        </div>
        <button
          onClick={handleReset}
          className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors px-4 py-2 rounded-md hover:bg-muted"
        >
          New Session
        </button>
      </header>
      
      {session.kind === "single_view" ? (
        <ViewerShell session={session} />
      ) : (
        <div className="flex-grow flex items-center justify-center p-8 bg-muted/20">
          <div className="max-w-md w-full text-center space-y-4">
            <div className="bg-background p-8 rounded-lg border border-border shadow-sm">
              <h2 className="text-lg font-semibold mb-2">
                {session.accepted.length} Files Ready to Merge
              </h2>
              <p className="text-sm text-muted-foreground">
                The files have been staged and are ready for merging or reordering.
                Multi-file merging will be available in Phase 3.
              </p>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
