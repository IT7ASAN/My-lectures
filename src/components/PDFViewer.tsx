import React, { useState, useRef, useEffect } from 'react';
import { FileText, Download, ExternalLink, Maximize2, Minimize2, ZoomIn, ZoomOut } from 'lucide-react';

interface PDFViewerProps {
  url: string;
  title: string;
}

export const PDFViewer: React.FC<PDFViewerProps> = ({ url, title }) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [zoom, setZoom] = useState(100);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleZoomIn = () => setZoom((z) => Math.min(z + 25, 200));
  const handleZoomOut = () => setZoom((z) => Math.max(z - 25, 75));

  const toggleFullscreen = () => {
    if (!containerRef.current) return;

    if (!isFullscreen) {
      if (containerRef.current.requestFullscreen) {
        containerRef.current.requestFullscreen().catch(() => {});
      }
      setIsFullscreen(true);
    } else {
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        setIsFullscreen(false);
      }
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`rounded-3xl overflow-hidden shadow-xl transition-all ${
        isFullscreen
          ? 'fixed inset-0 z-[9999] flex flex-col w-screen h-screen rounded-none'
          : 'w-full flex flex-col'
      }`}
      style={{
        background: 'var(--bg-card)',
        border: isFullscreen ? 'none' : '1.5px solid var(--border-olive)',
      }}
    >
      {/* Viewer Header Toolbar */}
      <div
        className="flex flex-wrap items-center justify-between px-4 py-3 gap-2 shrink-0"
        style={{
          background: 'var(--bg-surface)',
          borderBottom: '1px solid var(--border)',
        }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="p-2 rounded-xl text-white olive-gradient shrink-0"
          >
            <FileText className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <span
              className="font-bold text-xs sm:text-sm block truncate"
              style={{ color: 'var(--text-primary)' }}
            >
              {title}
            </span>
            <span className="text-[10px] block" style={{ color: 'var(--text-muted)' }}>
              عرض مستند PDF التفاعلي
            </span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Zoom controls */}
          <div
            className="hidden sm:flex items-center gap-1 px-2 py-1 rounded-xl text-xs"
            style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
          >
            <button
              onClick={handleZoomOut}
              className="p-1 rounded hover:opacity-70"
              style={{ color: 'var(--text-secondary)' }}
              title="تصغير"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="font-mono text-[11px] px-1" style={{ color: 'var(--olive-1)' }}>
              {zoom}%
            </span>
            <button
              onClick={handleZoomIn}
              className="p-1 rounded hover:opacity-70"
              style={{ color: 'var(--text-secondary)' }}
              title="تكبير"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Download button */}
          <a
            href={url}
            download
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-white text-xs font-semibold olive-gradient shadow transition hover:opacity-90"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">تحميل PDF</span>
          </a>

          {/* Open in external tab */}
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="p-1.5 rounded-xl transition hover:opacity-80"
            style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-secondary)' }}
            title="فتح في نافذة جديدة"
          >
            <ExternalLink className="w-4 h-4" />
          </a>

          {/* Fullscreen toggle */}
          <button
            onClick={toggleFullscreen}
            className="p-1.5 rounded-xl transition hover:opacity-80"
            style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--olive-1)' }}
            title={isFullscreen ? 'خروج من ملء الشاشة' : 'ملء الشاشة'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Embed PDF Container */}
      <div
        className="w-full flex-1 relative overflow-hidden"
        style={{
          background: 'var(--bg-base)',
          minHeight: isFullscreen ? 'calc(100vh - 60px)' : '650px',
        }}
      >
        <iframe
          src={`${url}#toolbar=1&navpanes=0&zoom=${zoom}`}
          className="w-full h-full border-none block"
          title={title}
          style={{ width: '100%', height: '100%', minHeight: isFullscreen ? '100vh' : '650px' }}
        />
      </div>
    </div>
  );
};
