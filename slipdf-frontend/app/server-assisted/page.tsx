"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, CloudUpload, ShieldCheck, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Handoff screen for files that exceed browser-safe limits or require
 * server-side processing for other reasons (e.g. encryption).
 */
export default function ServerAssistedPage() {
  return (
    <main className="min-h-screen bg-background flex flex-col items-center justify-center p-6 sm:p-12">
      <div className="max-w-2xl w-full space-y-12 text-center">
        <header className="space-y-4">
          <div className="mx-auto w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-6">
            <CloudUpload className="w-10 h-10" />
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
            Switching to Server Assistance
          </h1>
          <p className="text-xl text-muted-foreground leading-relaxed">
            This file exceeds browser-safe performance limits or requires advanced processing 
            not available in client-only mode.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-3 p-6 bg-card border rounded-xl text-left">
            <Zap className="w-8 h-8 text-amber-500" />
            <h3 className="font-bold text-lg">Performance</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Better handling for very large documents or complex layouts.
            </p>
          </div>
          <div className="space-y-3 p-6 bg-card border rounded-xl text-left">
            <ShieldCheck className="w-8 h-8 text-emerald-500" />
            <h3 className="font-bold text-lg">Privacy</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Secure upload with automated deletion after processing.
            </p>
          </div>
          <div className="space-y-3 p-6 bg-card border rounded-xl text-left">
            <CloudUpload className="w-8 h-8 text-blue-500" />
            <h3 className="font-bold text-lg">Advanced</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Support for encrypted files and complex structural edits.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-8">
          <Button asChild variant="outline" size="lg" className="w-full sm:w-auto h-12 px-8">
            <Link href="/">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Go Back
            </Link>
          </Button>
          <Button size="lg" className="w-full sm:w-auto h-12 px-12 font-bold shadow-lg shadow-primary/20" disabled>
            Continue to Server (Coming Soon)
          </Button>
        </div>

        <footer className="text-sm text-muted-foreground pt-12 border-t max-w-lg mx-auto leading-relaxed">
          The server-assisted path will be fully available in the next phase. 
          For now, please use files under 20MB for browser-only mode.
        </footer>
      </div>
    </main>
  );
}
