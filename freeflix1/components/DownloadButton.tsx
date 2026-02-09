import React, { useState, useCallback } from 'react';
import { VIDEO_MAPPING } from '../constants';

interface DownloadButtonProps {
  movieId: number | string;
  movieTitle: string;
  videoUrl?: string;
  minimal?: boolean;
}

const DownloadButton: React.FC<DownloadButtonProps> = ({ movieTitle, videoUrl, minimal = false }) => {
  const [status, setStatus] = useState<'idle' | 'downloading' | 'error' | 'success'>('idle');
  const [progress, setProgress] = useState(0);

  const handleDownload = useCallback(async (e: React.MouseEvent) => {
    e.stopPropagation();
    const url = videoUrl || VIDEO_MAPPING['DEFAULT'];
    
    // Fallback for non-direct links (like embeds) or if user is on a restricted mobile environment
    if (!url.startsWith('http') || url.includes('vidsrc') || url.includes('embed')) {
      window.open(url, '_blank');
      return;
    }

    try {
      setStatus('downloading');
      setProgress(0);
      
      const response = await fetch(url);
      if (!response.ok) throw new Error('Source inaccessible');

      const reader = response.body?.getReader();
      const contentLength = Number(response.headers.get('Content-Length')) || 0;
      
      if (!reader) throw new Error('Stream unavailable');

      let receivedLength = 0;
      const chunks: Uint8Array[] = [];

      while(true) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        receivedLength += value.length;
        if (contentLength) {
          setProgress(Math.round((receivedLength / contentLength) * 100));
        }
      }

      const blob = new Blob(chunks, { type: 'video/mp4' });
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.setAttribute('download', `${movieTitle.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_freeflix.mp4`);
      document.body.appendChild(link);
      link.click();
      
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
      
      setStatus('success');
      setTimeout(() => setStatus('idle'), 3000);
    } catch (error) {
      console.error('Download error:', error);
      setStatus('error');
      // If CORS or Fetch fails, try simple direct download via window.open
      setTimeout(() => {
        if (confirm("Direct stream download failed due to provider restrictions. Would you like to try a direct link instead?")) {
           window.open(url, '_blank');
        }
        setStatus('idle');
      }, 500);
    }
  }, [videoUrl, movieTitle]);

  if (minimal) {
    return (
      <button 
        onClick={handleDownload}
        disabled={status === 'downloading'}
        className={`p-2 transition-all rounded-lg ${status === 'error' ? 'text-red-500' : status === 'success' ? 'text-green-500' : 'text-zinc-500 hover:text-white hover:bg-white/10'}`}
        title="Offline Save"
        aria-label={`Download ${movieTitle}`}
      >
        {status === 'downloading' ? (
          <div className="relative w-6 h-6 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
              <circle cx="18" cy="18" r="16" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="100" strokeDashoffset={100 - progress} className="text-red-600 transition-all duration-300" />
            </svg>
            <span className="absolute text-[6px] font-black">{progress}%</span>
          </div>
        ) : status === 'success' ? (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
        ) : (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
        )}
      </button>
    );
  }

  return (
    <button
      onClick={handleDownload}
      disabled={status === 'downloading'}
      className={`relative flex items-center gap-3 px-8 py-4 rounded-xl font-black transition-all border overflow-hidden shadow-2xl active:scale-95 group ${
        status === 'downloading' 
          ? 'bg-zinc-800 border-zinc-700 text-zinc-500 cursor-wait' 
          : status === 'success'
          ? 'bg-green-600 border-green-500 text-white'
          : 'bg-white/10 border-white/10 hover:bg-white/20 text-white'
      }`}
    >
      {/* Progress Background Filler */}
      {status === 'downloading' && (
        <div 
          className="absolute inset-y-0 left-0 bg-red-600/20 transition-all duration-300 border-r border-red-600/50" 
          style={{ width: `${progress}%` }} 
        />
      )}

      <div className="relative z-10 flex items-center gap-3">
        {status === 'downloading' ? (
          <svg className="w-6 h-6 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        ) : status === 'success' ? (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        ) : (
          <svg className="w-6 h-6 group-hover:translate-y-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
        )}
        
        <span className="uppercase tracking-[0.15em] text-xs">
          {status === 'downloading' ? `Saving ${progress}%` : status === 'success' ? 'Content Saved' : 'Offline Save'}
        </span>
      </div>
    </button>
  );
};

export default DownloadButton;