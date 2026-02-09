import React, { useEffect, useState, useRef } from 'react';
import { Movie, MovieDetails as MovieDetailsType, Episode } from '../types';
import { fetchMovieDetails } from '../services/tmdbService';
import { getMovieAIInsight } from '../services/aiService';
import { IMAGE_BASE_URL, VIDEO_MAPPING } from '../constants';
import DownloadButton from './DownloadButton';
import VideoPlayer from './VideoPlayer';

interface MovieDetailsProps {
  movie: Movie;
  onClose: () => void;
  onGoHome: () => void;
}

const MovieDetails: React.FC<MovieDetailsProps> = ({ movie, onClose, onGoHome }) => {
  const [details, setDetails] = useState<MovieDetailsType | null>(null);
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeSeason, setActiveSeason] = useState(0);
  const [playerConfig, setPlayerConfig] = useState<{show: boolean, videoUrl: string, title: string}>({show: false, videoUrl: '', title: ''});
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [movieData, insight] = await Promise.all([
          fetchMovieDetails(movie.id),
          getMovieAIInsight(movie.title || movie.name || '', movie.overview)
        ]);
        
        setDetails(movieData);
        setAiInsight(insight);
      } catch (err) {
        console.error('Error loading movie details:', err);
      } finally {
        setLoading(false);
      }
    };
    loadData();

    if (dialogRef.current) {
      dialogRef.current.focus();
    }
    
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !playerConfig.show) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [movie.id, onClose, playerConfig.show]);

  const currentVideoUrl = movie.videoUrl || VIDEO_MAPPING['DEFAULT'];
  const backdropUrl = (movie.backdrop_path?.startsWith('http') || movie.backdrop_path?.startsWith('blob:'))
    ? movie.backdrop_path 
    : movie.backdrop_path ? `https://image.tmdb.org/t/p/original${movie.backdrop_path}` : 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=2000';

  const handlePlayMovie = () => {
    if (movie.type === 'series' && movie.seasons?.[0]?.episodes?.[0]) {
       handlePlayEpisode(movie.seasons[0].episodes[0]);
    } else {
      setPlayerConfig({ 
        show: true, 
        videoUrl: currentVideoUrl, 
        title: movie.title || movie.name || '' 
      });
    }
  };

  const handlePlayEpisode = (ep: Episode) => {
    setPlayerConfig({ 
      show: true, 
      videoUrl: ep.videoUrl, 
      title: `${movie.title || movie.name} - S${activeSeason + 1}E${ep.episode_number}: ${ep.title}` 
    });
  };

  return (
    <>
      <div 
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md overflow-y-auto pt-20 animate-fade-in"
        role="dialog"
        aria-modal="true"
        aria-labelledby="movie-details-title"
        ref={dialogRef}
        tabIndex={-1}
      >
        <div className="relative w-full max-w-5xl bg-[#181818] rounded-2xl overflow-hidden shadow-[0_0_60px_rgba(0,0,0,0.8)] border border-white/5 pb-12">
          {/* Refined Header Actions */}
          <div className="absolute top-6 left-6 right-6 z-20 flex justify-between items-center pointer-events-auto">
             <button 
                onClick={onGoHome} 
                className="flex items-center gap-2.5 px-5 py-2.5 bg-black/60 hover:bg-red-600 rounded-xl text-[10px] font-black tracking-widest transition-all border border-white/10 shadow-2xl uppercase group whitespace-nowrap"
                aria-label="Return Home"
              >
                <svg className="w-4 h-4 text-white group-hover:scale-110 transition-transform" aria-hidden="true" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>
                </svg>
                DASHBOARD
              </button>
              <button 
                onClick={onClose} 
                className="p-3 bg-black/60 rounded-full hover:bg-white/20 transition-all border border-white/10 shadow-2xl"
                aria-label="Close details"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
          </div>

          <div className="relative aspect-[16/8] md:aspect-[21/9]">
            <img src={backdropUrl} className="w-full h-full object-cover" alt="" aria-hidden="true" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#181818] via-[#181818]/40 to-transparent" />
            <div className="absolute bottom-10 left-6 right-6 md:left-10 md:right-10">
               <div className="flex items-center gap-2 mb-2">
                 <span className="bg-red-600 text-[8px] font-black px-1.5 py-0.5 rounded tracking-widest uppercase">N</span>
                 <span className="text-zinc-300 font-bold tracking-[0.3em] text-[8px] uppercase">{movie.type === 'series' ? 'Series' : 'Film'}</span>
               </div>
               <h1 id="movie-details-title" className="text-4xl md:text-6xl font-black mb-6 drop-shadow-2xl tracking-tighter uppercase leading-none">{movie.title || movie.name}</h1>
               <div className="flex flex-wrap gap-4">
                  <button onClick={handlePlayMovie} className="flex items-center gap-3 bg-white text-black px-8 py-4 rounded-xl font-black text-lg hover:scale-105 transition-all shadow-xl active:scale-95 group">
                    <svg className="w-8 h-8 fill-red-600" aria-hidden="true" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
                    {movie.type === 'series' ? 'RESUME S1:E1' : 'PLAY NOW'}
                  </button>
                  {movie.type === 'movie' && (
                    <DownloadButton movieId={movie.id} movieTitle={movie.title || movie.name || 'Movie'} videoUrl={currentVideoUrl} />
                  )}
               </div>
            </div>
          </div>

          <div className="p-6 md:p-10 grid md:grid-cols-3 gap-12">
            <div className="md:col-span-2 space-y-8">
              <div className="flex items-center gap-4 text-sm font-black">
                <span className="text-green-400">{Math.round((movie.vote_average || 0) * 10)}% Match</span>
                <span className="bg-zinc-800 px-2 py-1 rounded text-[10px] tracking-widest text-zinc-300 uppercase border border-white/5">{movie.type === 'series' ? 'TV SERIES' : 'FEATURE FILM'}</span>
                <span className="text-zinc-400">{movie.release_date?.split('-')[0] || movie.first_air_date?.split('-')[0] || '2025'}</span>
              </div>
              
              {aiInsight && (
                <div className="bg-red-600/5 border-l-4 border-red-600 p-6 rounded-r-xl" role="complementary" aria-label="AI recommendation">
                  <p className="text-red-500 text-[10px] font-black uppercase mb-2 tracking-[0.2em]">Why Watch on FreeFlix</p>
                  <p className="italic text-gray-200 text-lg leading-relaxed">{aiInsight}</p>
                </div>
              )}

              <p className="text-xl leading-relaxed text-gray-300 font-medium">{movie.overview}</p>
              
              {/* Episodes Section for Series */}
              {movie.type === 'series' && movie.seasons && movie.seasons.length > 0 && (
                <div className="pt-10 space-y-6">
                  <div className="flex justify-between items-center border-b border-white/10 pb-4">
                    <h3 className="text-2xl font-black uppercase tracking-tighter italic">Library <span className="text-red-600">Inventory</span></h3>
                    <div className="flex items-center gap-2">
                      <label htmlFor="season-selector" className="sr-only">Select Season</label>
                      <select 
                        id="season-selector"
                        value={activeSeason} 
                        onChange={(e) => setActiveSeason(Number(e.target.value))}
                        className="bg-zinc-800 text-white font-black uppercase tracking-widest text-xs p-3 rounded-lg border border-white/10 outline-none hover:border-red-600 transition-colors"
                      >
                        {movie.seasons.map((s, idx) => <option key={s.id} value={idx}>{s.name}</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-4" role="list" aria-label="Episode list">
                    {movie.seasons[activeSeason].episodes.map((ep) => (
                      <div key={ep.id} role="listitem" className="group flex flex-col md:flex-row gap-6 p-5 rounded-2xl hover:bg-white/5 transition-all border border-transparent hover:border-white/10 transform hover:-translate-y-1">
                        <div className="relative aspect-video w-full md:w-56 bg-zinc-900 rounded-xl overflow-hidden shrink-0 shadow-2xl">
                          <img src={ep.still_path || backdropUrl} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt="" aria-hidden="true" />
                          <button 
                            onClick={() => handlePlayEpisode(ep)}
                            className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity"
                            aria-label={`Play episode ${ep.episode_number}: ${ep.title}`}
                          >
                            <svg className="w-12 h-12 fill-white drop-shadow-lg" aria-hidden="true" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
                          </button>
                        </div>
                        <div className="flex-1 space-y-2">
                           <div className="flex justify-between items-start gap-4">
                             <div>
                               <h4 className="font-black text-lg text-white uppercase tracking-tighter leading-tight">{ep.episode_number}. {ep.title}</h4>
                               <p className="text-red-600 text-[9px] font-black uppercase tracking-[0.2em] mt-1">Ready for Stream</p>
                             </div>
                             <div className="flex items-center gap-2">
                               <button 
                                 onClick={() => handlePlayEpisode(ep)}
                                 className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-white transition-all border border-white/5 md:hidden"
                               >
                                 <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
                               </button>
                               <DownloadButton movieId={ep.id} movieTitle={ep.title} videoUrl={ep.videoUrl} minimal />
                             </div>
                           </div>
                           <p className="text-zinc-500 text-sm line-clamp-2 font-medium italic">{ep.overview || "Encrypted transmission received. No synopsis available."}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <aside className="space-y-6 text-sm" aria-label="Content Metadata">
               <div className="space-y-1">
                 <p className="text-zinc-600 font-black uppercase text-[10px] tracking-widest">Metadata</p>
                 <p className="text-zinc-200 font-bold uppercase tracking-tighter">{details?.genres?.map(g => g.name).join(' // ') || 'Action // Global // Free'}</p>
               </div>
               <div className="p-5 bg-zinc-900/50 rounded-2xl border border-white/5 space-y-4">
                  <div className="flex items-center gap-2 text-zinc-500">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14.5v-9l6 4.5-6 4.5z"/></svg>
                    <span className="text-[10px] font-black uppercase tracking-widest">Offline Capable</span>
                  </div>
                  <p className="text-zinc-400 text-[11px] leading-relaxed uppercase tracking-tight">Save episodes to your personal device. Verified secure CDN delivery enabled for this title.</p>
                  <button onClick={onGoHome} className="w-full py-3 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl text-[9px] font-black uppercase tracking-widest text-white transition-all">Back to Dashboard</button>
               </div>
            </aside>
          </div>
        </div>
      </div>
      
      {playerConfig.show && (
        <VideoPlayer 
          videoUrl={playerConfig.videoUrl} 
          title={playerConfig.title} 
          onClose={() => setPlayerConfig({...playerConfig, show: false})}
          onGoHome={onGoHome}
        />
      )}
    </>
  );
};

export default MovieDetails;