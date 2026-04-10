"use client";

import { useState, useEffect } from 'react';
import type * as pdfjs from 'pdfjs-dist';
import { PdfSession } from '@/lib/pdf/types';
import { loadPdf, RenderStatus } from '@/lib/pdf/rendering';
import { PdfCanvas } from './pdf-canvas';
import { PageToolbar } from './page-toolbar';
import { ThumbnailRail } from './thumbnail-rail';
import { cn } from '@/lib/utils';

interface ViewerShellProps {
  session: PdfSession;
}

export function ViewerShell({ session }: ViewerShellProps) {
  const [pdf, setPdf] = useState<pdfjs.PDFDocumentProxy | null>(null);
  const [loadingStatus, setLoadingStatus] = useState<RenderStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [zoom, setZoom] = useState(1.0);

  useEffect(() => {
    if (session.kind !== 'single_view' || session.accepted.length === 0) return;

    const file = session.accepted[0].file;
    let isCancelled = false;

    const initPdf = async () => {
      setLoadingStatus('loading');
      setError(null);
      try {
        const loadedPdf = await loadPdf(file);
        if (!isCancelled) {
          setPdf(loadedPdf);
          setLoadingStatus('ready');
          setCurrentPage(1);
        }
      } catch (err) {
        if (!isCancelled) {
          console.error('Failed to load PDF in shell:', err);
          setLoadingStatus('failed');
          setError('Failed to load PDF document');
        }
      }
    };

    initPdf();

    return () => {
      isCancelled = true;
    };
  }, [session]);

  if (loadingStatus === 'loading') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
        <p className="text-muted-foreground animate-pulse">Loading document...</p>
      </div>
    );
  }

  if (loadingStatus === 'failed') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6">
        <div className="text-destructive mb-4 text-4xl">⚠️</div>
        <h2 className="text-xl font-bold mb-2">Something went wrong</h2>
        <p className="text-muted-foreground max-w-md">{error || 'We couldn\'t load the PDF file.'}</p>
      </div>
    );
  }

  if (!pdf) return null;

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] bg-muted/30 overflow-hidden">
      <PageToolbar
        currentPage={currentPage}
        totalPages={pdf.numPages}
        zoom={zoom}
        onPageChange={setCurrentPage}
        onZoomChange={setZoom}
      />
      
      <div className="flex flex-1 overflow-hidden">
        {/* Responsive: hide thumbnail rail on mobile, show on tablet/desktop */}
        <ThumbnailRail
          pageCount={pdf.numPages}
          currentPage={currentPage}
          onPageChange={setCurrentPage}
          className="hidden md:flex"
        />
        
        <div className="flex-1 overflow-auto p-4 md:p-8 flex justify-center items-start">
          <div className="bg-white shadow-lg rounded-sm overflow-hidden min-h-[100px] mb-8">
            <PdfCanvas 
              pdf={pdf} 
              pageNumber={currentPage} 
              scale={zoom} 
            />
          </div>
        </div>
      </div>
      
      {/* Status Bar */}
      <div className="h-8 px-4 border-t bg-muted text-[10px] uppercase tracking-wider font-semibold flex justify-between items-center text-muted-foreground shrink-0">
        <div className="flex gap-4">
          <span>{session.accepted[0].file.name}</span>
          <span>{pdf.numPages} Pages</span>
        </div>
        <div className="flex gap-4">
          <span>Scale {Math.round(zoom * 100)}%</span>
          <span className="text-accent">Ready</span>
        </div>
      </div>
    </div>
  );
}
