import React, { useState, useEffect, useRef } from 'react';

interface VideoPlayerProps {
  videoUrl: string; 
  tmdbId?: string | number; 
  title: string;
  onClose: () => void;
  onGoHome: () => void;
  mode?: 'trailer' | 'full';
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ videoUrl, tmdbId, title, onClose, onGoHome, mode = 'trailer' }) => {
  const [activeSource, setActiveSource] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [showErrorHelp, setShowErrorHelp] = useState(false);
  const [isHudVisible, setIsHudVisible] = useState(true);
  const [selectedQuality, setSelectedQuality] = useState('1080p');
  const [showQualityMenu, setShowQualityMenu] = useState(false);
  const hudTimeoutRef = useRef<number | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const qualities = ['360p', '480p', '720p', '1080p', '4K'];

  const movieSources = [
    { name: 'Vidsrc PRO', url: (id: string | number) => `https://vidsrc.pro/embed/movie/${id}` },
    { name: 'Vidsrc TO', url: (id: string | number) => `https://vidsrc.to/embed/movie/${id}` },
    { name: 'SuperEmbed', url: (id: string | number) => `https://multiembed.mov/?video_id=${id}&tmdb=1` },
  ];

  const resetHudTimeout = () => {
    setIsHudVisible(true);
    if (hudTimeoutRef.current) window.clearTimeout(hudTimeoutRef.current);
    hudTimeoutRef.current = window.setTimeout(() => {
      setIsHudVisible(false);
      setShowQualityMenu(false);
    }, 4000); 
  };

  useEffect(() => {
    const handleEvents = () => resetHudTimeout();
    window.addEventListener('mousemove', handleEvents);
    window.addEventListener('mousedown', handleEvents);
    window.addEventListener('keydown', handleEvents);
    resetHudTimeout();

    // Focus management
    if (containerRef.current) {
        containerRef.current.focus();
    }

    const handleGlobalKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleGlobalKeyDown);

    return () => {
      window.removeEventListener('mousemove', handleEvents);
      window.removeEventListener('mousedown', handleEvents);
      window.removeEventListener('keydown', handleEvents);
      window.removeEventListener('keydown', handleGlobalKeyDown);
      if (hudTimeoutRef.current) window.clearTimeout(hudTimeoutRef.current);
    };
  }, [onClose]);

  const getProcessedUrl = (url: string) => {
    let processed = url.trim();
    if (processed.includes('dropbox.com')) {
      processed = processed.replace('www.dropbox.com', 'dl.dropboxusercontent.com');
      processed = processed.replace('dropbox.com', 'dl.dropboxusercontent.com');
      try {
        const urlObj = new URL(processed);
        urlObj.searchParams.delete('dl');
        urlObj.searchParams.set('raw', '1');
        return urlObj.toString();
      } catch (e) {
        return processed.split('?')[0] + '?raw=1';
      }
    }
    if (processed.includes('drive.google.com')) {
      const match = processed.match(/\/file\/d\/([^/]+)/);
      if (match) return `https://drive.google.com/file/d/${match[1]}/preview`;
    }
    if (processed.includes('mega.nz')) {
      processed = processed.replace('/file/', '/embed/');
      if (processed.includes('/#!')) {
        const parts = processed.split('/#!')[1].split('!');
        if (parts.length >= 2) processed = `https://mega.nz/embed/${parts[0]}#${parts[1]}`;
      }
      return processed;
    }
    return processed;
  };

  const finalUrl = getProcessedUrl(videoUrl);
  const isDirectVideo = finalUrl.toLowerCase().includes('.mp4') || 
                        finalUrl.toLowerCase().includes('.mkv') || 
                        finalUrl.includes('?raw=1') ||
                        finalUrl.startsWith('blob:');

  const currentEmbedUrl = (tmdbId && !videoUrl.startsWith('http')) 
    ? movieSources[activeSource].url(tmdbId) 
    : finalUrl;

  const launchExternal = () => {
    window.open(currentEmbedUrl, '_blank');
  };

  return (
    <div 
      ref={containerRef}
      className="fixed inset-0 z-[100] bg-black flex flex-col overflow-hidden group outline-none" 
      style={{ cursor: isHudVisible ? 'default' : 'none' }}
      role="dialog"
      aria-modal="true"
      aria-label={`Video player for ${title}`}
      tabIndex={-1}
    >
      
      {/* HEADER HUD */}
      <div 
        className={`absolute top-0 left-0 right-0 p-3 md:p-5 flex items-center justify-between bg-gradient-to-b from-black/95 via-black/40 to-transparent z-50 transition-all duration-500 ${isHudVisible ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0 pointer-events-none'}`}
        aria-hidden={!isHudVisible}
      >
        <div className="flex items-center gap-4">
          <button 
            onClick={onClose} 
            className="p-2 bg-white/10 hover:bg-red-600 rounded-lg transition-all border border-white/5 active:scale-90"
            aria-label="Back to details"
          >
            <svg className="w-5 h-5 text-white" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          </button>
          <div className="flex flex-col">
            <h1 className="text-white text-xs md:text-lg font-black uppercase tracking-tighter truncate max-w-[150px] md:max-w-xl">{title}</h1>
            <div className="flex items-center gap-2">
              <span className="text-[7px] font-black px-1.5 py-0.5 rounded bg-white/5 text-zinc-400 uppercase tracking-widest border border-white/5">
                STREAMING {selectedQuality} • STABLE
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 md:gap-4">
          {/* Quality Picker */}
          <div className="relative">
            <button 
              onClick={(e) => { e.stopPropagation(); setShowQualityMenu(!showQualityMenu); }}
              className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white text-[9px] font-black rounded-lg transition-all border border-white/5 flex items-center gap-2 uppercase tracking-widest"
              aria-label={`Select quality, current: ${selectedQuality}`}
              aria-haspopup="true"
              aria-expanded={showQualityMenu}
            >
              <svg className="w-3 h-3" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
              {selectedQuality}
            </button>
            {showQualityMenu && (
              <div 
                className="absolute right-0 mt-2 w-28 bg-black/95 border border-white/10 rounded-xl overflow-hidden shadow-2xl animate-fade-in backdrop-blur-xl"
                role="menu"
              >
                {qualities.map(q => (
                  <button 
                    key={q} 
                    role="menuitem"
                    onClick={() => { setSelectedQuality(q); setShowQualityMenu(false); }}
                    className={`w-full text-left px-4 py-2 text-[9px] font-black uppercase tracking-widest hover:bg-white/10 transition-colors ${selectedQuality === q ? 'text-red-500 bg-red-600/5' : 'text-zinc-500'}`}
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button onClick={onGoHome} className="px-3 py-1.5 bg-red-600 text-white text-[9px] font-black rounded-lg transition-all hover:bg-red-700 shadow-xl uppercase tracking-widest active:scale-95">
            Exit
          </button>
        </div>
      </div>

      {/* FOOTER HUD */}
      <div 
        className={`absolute bottom-0 left-0 right-0 p-3 md:p-5 flex justify-between items-center bg-gradient-to-t from-black/95 via-black/40 to-transparent z-50 transition-all duration-500 ${isHudVisible ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0 pointer-events-none'}`}
        aria-hidden={!isHudVisible}
      >
        <div className="flex gap-4">
           <span className="text-[7px] font-black text-zinc-500 uppercase tracking-[0.4em] leading-none">AUTO_SYNC: OK // QUALITY: {selectedQuality} // LATENCY: 22MS</span>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={launchExternal} className="text-[8px] font-black text-zinc-500 hover:text-white uppercase tracking-widest transition-colors">Popout Player</button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 relative bg-black flex items-center justify-center" onClick={resetHudTimeout}>
        {isLoading && (
          <div 
            className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black gap-4"
            role="status"
            aria-live="polite"
          >
            <div className="w-10 h-10 border-2 border-red-600/20 border-t-red-600 rounded-full animate-spin"></div>
            <p className="text-[8px] font-black text-zinc-500 uppercase tracking-[0.5em] animate-pulse">Establishing Connection...</p>
          </div>
        )}

        {isDirectVideo ? (
          <video 
            ref={videoRef}
            src={currentEmbedUrl} 
            className="w-full h-full object-contain" 
            autoPlay 
            controls={isHudVisible} 
            onCanPlay={() => setIsLoading(false)}
            onWaiting={() => setIsLoading(true)}
            onPlaying={() => setIsLoading(false)}
            onError={() => setShowErrorHelp(true)}
            aria-label={`Playing ${title}`}
          />
        ) : (
          <iframe 
            src={currentEmbedUrl}
            className="w-full h-full border-none"
            allowFullScreen
            referrerPolicy="no-referrer"
            onLoad={() => setIsLoading(false)}
            title={`Video player content for ${title}`}
          />
        )}

        {showErrorHelp && (
          <div className="absolute inset-0 z-40 bg-black/95 flex flex-col items-center justify-center p-8 text-center gap-6" role="alert">
            <h2 className="text-xl font-black uppercase tracking-tighter text-red-600 italic">Streaming Error</h2>
            <p className="text-zinc-500 text-[10px] uppercase max-w-xs leading-relaxed font-bold">The current stream source failed to load. Please try again or pop out the window.</p>
            <div className="flex gap-4">
              <button onClick={launchExternal} className="bg-red-600 px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest text-white shadow-xl">Open External</button>
              <button onClick={onClose} className="bg-zinc-800 px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest text-zinc-400">Back Home</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VideoPlayer;