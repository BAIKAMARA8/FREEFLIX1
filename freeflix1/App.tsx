
import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { Movie, MovieCategory } from './types';
import { fetchTrending, fetchTopRated, fetchUpcoming, searchMovies } from './services/tmdbService';
import Navbar from './components/Navbar';
import MovieCard from './components/MovieCard';
import MovieDetails from './components/MovieDetails';
import AdminPortal from './components/AdminPortal';
import VideoPlayer from './components/VideoPlayer';
import DownloadAppModal from './components/DownloadAppModal';
import { IMAGE_BASE_URL } from './constants';

const MovieRow = React.memo(({ title, movies, id, onSelect, customMovies }: { 
  title: string, 
  movies: Movie[], 
  id?: string, 
  onSelect: (m: Movie) => void,
  customMovies: Movie[]
}) => {
  if (!movies || movies.length === 0) return null;
  return (
    <section id={id} className="py-2 md:py-4 px-4 md:px-12 group/row animate-fade-in relative z-20" aria-labelledby={`${id}-heading`}>
      <div className="flex items-center justify-between mb-4">
        <h2 id={`${id}-heading`} className="text-base md:text-xl font-black flex items-center gap-2 group-hover/row:text-red-500 transition-colors uppercase tracking-tighter">
          {title}
          <span className="opacity-0 group-hover/row:opacity-100 transition-all ml-2 text-[7px] font-black tracking-[0.2em] uppercase text-zinc-500">Explore &gt;</span>
        </h2>
      </div>
      <div className="movie-row-scroller hide-scrollbar" role="list">
        {movies.map(movie => {
          const displayMovie = customMovies.find(cm => cm.id === movie.id) || { ...movie, type: movie.type || 'movie' };
          return (
            <div role="listitem" key={movie.id}>
              <MovieCard movie={displayMovie} onSelect={onSelect} />
            </div>
          );
        })}
      </div>
    </section>
  );
});

const App: React.FC = () => {
  const [trending, setTrending] = useState<Movie[]>([]);
  const [topRated, setTopRated] = useState<Movie[]>([]);
  const [upcoming, setUpcoming] = useState<Movie[]>([]);
  const [customMovies, setCustomMovies] = useState<Movie[]>([]);
  const [searchResults, setSearchResults] = useState<Movie[]>([]);
  const [featuredMovie, setFeaturedMovie] = useState<Movie | null>(null);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [quickPlayMovie, setQuickPlayMovie] = useState<Movie | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAdmin, setShowAdmin] = useState(false);
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  // Combine all system movies for admin management
  const allSystemMovies = useMemo(() => {
    const combined = [...trending, ...topRated, ...upcoming];
    return combined.filter((v, i, a) => a.findIndex(t => (t.id === v.id)) === i);
  }, [trending, topRated, upcoming]);

  // Derived collections for specific UI rows
  const tvSeries = useMemo(() => {
    const combined = [...customMovies, ...trending, ...topRated, ...upcoming];
    return combined.filter(m => m.type === 'series').filter((v, i, a) => a.findIndex(t => (t.id === v.id)) === i);
  }, [customMovies, trending, topRated, upcoming]);

  useEffect(() => {
    const stored = localStorage.getItem('custom_movies');
    if (stored) {
      setCustomMovies(JSON.parse(stored));
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    });

    const loadInitialData = async () => {
      try {
        const [trend, top, up] = await Promise.all([
          fetchTrending(),
          fetchTopRated(),
          fetchUpcoming()
        ]);
        
        setTrending(trend || []);
        setTopRated(top || []);
        setUpcoming(up || []);

        if (trend && trend.length > 0) {
          setFeaturedMovie(trend[Math.floor(Math.random() * Math.min(trend.length, 5))]);
        }
      } catch (err) {
        console.error("Init Error:", err);
      } finally {
        setTimeout(() => setIsLoading(false), 200);
      }
    };
    loadInitialData();
  }, []);

  useEffect(() => {
    if (selectedMovie || quickPlayMovie || showAdmin || showDownloadModal) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [selectedMovie, quickPlayMovie, showAdmin, showDownloadModal]);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setIsSearching(false);
      setSearchResults([]);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      setIsSearching(true);
      try {
        const localMatches = customMovies.filter(m => 
          (m.title || m.name || '').toLowerCase().includes(searchQuery.toLowerCase())
        );
        const serviceResults = await searchMovies(searchQuery);
        const combined = [...localMatches];
        serviceResults.forEach(tm => {
          if (!combined.some(lm => lm.id === tm.id)) combined.push({ ...tm, type: 'movie' });
        });
        setSearchResults(combined);
      } catch (err) {}
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery, customMovies]);

  const handleGoHome = useCallback(() => {
    setIsSearching(false);
    setSearchQuery('');
    setSearchResults([]);
    setSelectedMovie(null);
    setQuickPlayMovie(null);
    setShowAdmin(false);
    setShowDownloadModal(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleSelectMovie = useCallback((movie: Movie) => {
    setSelectedMovie(movie);
  }, []);

  const featuredBackdrop = useMemo(() => {
    if (!featuredMovie) return '';
    return (featuredMovie.backdrop_path?.startsWith('http') || featuredMovie.backdrop_path?.startsWith('blob:'))
      ? featuredMovie.backdrop_path 
      : `${IMAGE_BASE_URL}${featuredMovie.backdrop_path}`;
  }, [featuredMovie]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#141414] flex flex-col items-center justify-center space-y-6" role="status" aria-label="Loading application">
        <h1 className="text-6xl font-black text-[#E50914] tracking-tighter animate-pulse-slow">FREEFLIX</h1>
        <div className="w-48 h-1 bg-zinc-800 rounded-full overflow-hidden relative border border-white/5">
          <div className="absolute inset-y-0 left-0 bg-red-600 w-1/3 loading-bar shadow-[0_0_15px_rgba(229,9,20,0.8)]"></div>
        </div>
        <p className="text-[10px] font-black uppercase tracking-[0.5em] text-zinc-500 animate-pulse">Syncing Content Streams</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#141414] text-white selection:bg-red-600 relative overflow-x-hidden">
      <Navbar 
        onSearch={setSearchQuery} 
        onOpenAdmin={() => setShowAdmin(true)} 
        onGoHome={handleGoHome} 
        onDownloadApp={() => setShowDownloadModal(true)} 
      />

      <main id="main-content" className="outline-none" tabIndex={-1}>
        {!isSearching ? (
          <div className="animate-fade-in">
            {featuredMovie && (
              <section className="relative h-[85vh] md:h-[92vh] w-full overflow-hidden" aria-label="Featured content">
                <img src={featuredBackdrop} className="w-full h-full object-cover" alt="" aria-hidden="true" />
                <div className="absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-black/95 to-transparent z-10" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-[#141414]/30 to-transparent z-10" />
                
                <div className="absolute bottom-[25%] md:bottom-[35%] left-4 md:left-12 max-w-2xl space-y-4 md:space-y-6 z-20">
                  <div className="flex items-center gap-3">
                    <span className="bg-red-600 text-[10px] font-black px-2 py-0.5 rounded-sm tracking-widest shadow-lg">N</span>
                    <span className="text-zinc-300 font-bold tracking-[0.3em] text-[10px] uppercase drop-shadow-md">FreeFlix Original</span>
                  </div>
                  <h1 className="text-4xl md:text-8xl font-black drop-shadow-2xl uppercase tracking-tighter leading-none">{featuredMovie.title || featuredMovie.name}</h1>
                  <p className="text-sm md:text-xl drop-shadow-lg line-clamp-2 text-gray-300 font-medium max-w-xl italic opacity-90">{featuredMovie.overview}</p>
                  <div className="flex gap-3 md:gap-4 pt-4">
                    <button 
                      onClick={() => {
                        const m = customMovies.find(cm => cm.id === featuredMovie.id) || { ...featuredMovie, type: featuredMovie.type || 'movie' };
                        if (m.type === 'series' && m.seasons?.[0]?.episodes?.[0]) {
                          setQuickPlayMovie({ ...m, videoUrl: m.seasons[0].episodes[0].videoUrl });
                        } else {
                          setQuickPlayMovie(m);
                        }
                      }} 
                      className="flex items-center gap-2 md:gap-3 bg-white text-black px-6 md:px-12 py-3 md:py-4 rounded-xl font-black text-sm md:text-xl hover:bg-zinc-200 transition-all active:scale-95 shadow-2xl"
                      aria-label={`Play ${featuredMovie.title || featuredMovie.name} now`}
                    >
                      <svg className="w-5 h-5 md:w-8 md:h-8 fill-red-600" aria-hidden="true" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                      Play Now
                    </button>
                    <button 
                      onClick={() => setSelectedMovie(featuredMovie)} 
                      className="flex items-center gap-2 md:gap-3 bg-zinc-600/50 text-white px-5 md:px-10 py-3 md:py-4 rounded-xl font-black text-sm md:text-xl hover:bg-zinc-600 transition-all backdrop-blur-md border border-white/10 shadow-xl"
                      aria-label={`More information about ${featuredMovie.title || featuredMovie.name}`}
                    >
                      More Info
                    </button>
                  </div>
                </div>
              </section>
            )}

            <div className="-mt-32 md:-mt-56 relative z-30 space-y-2 md:space-y-4 pb-24">
              <MovieRow title="My Watchlist" movies={customMovies} id="uploads" onSelect={handleSelectMovie} customMovies={customMovies} />
              <MovieRow title="Global Trending" movies={trending} id="trending" onSelect={handleSelectMovie} customMovies={customMovies} />
              <MovieRow title="Binge-Worthy Series" movies={tvSeries} id="tv-shows" onSelect={handleSelectMovie} customMovies={customMovies} />
              <MovieRow title="Critics Choice" movies={topRated} id="top-rated" onSelect={handleSelectMovie} customMovies={customMovies} />
              <MovieRow title="Recently Added" movies={upcoming} id="recently-added" onSelect={handleSelectMovie} customMovies={customMovies} />
            </div>
          </div>
        ) : (
          <section className="pt-24 px-4 md:px-12 animate-fade-in min-h-screen" aria-labelledby="search-results-heading">
            <div className="flex items-center justify-between mb-8">
              <h2 id="search-results-heading" className="text-2xl md:text-3xl font-black uppercase tracking-tighter">Results for "{searchQuery}"</h2>
              <button onClick={handleGoHome} className="text-zinc-500 hover:text-white font-black uppercase tracking-widest text-[10px] transition-colors flex items-center gap-2">
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>
                Dashboard
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6" role="list">
              {searchResults.length > 0 ? (
                searchResults.map(movie => (
                  <div key={movie.id} role="listitem">
                    <MovieCard movie={movie} onSelect={handleSelectMovie} />
                  </div>
                ))
              ) : (
                <div className="col-span-full py-32 flex flex-col items-center justify-center gap-6 opacity-50">
                  <p className="text-zinc-500 font-bold italic uppercase tracking-[0.3em] text-xs">No matching content found.</p>
                  <button onClick={handleGoHome} className="bg-white/10 px-8 py-3 rounded-xl font-black uppercase tracking-widest text-[10px] hover:bg-white/20 transition-all">Back to Home</button>
                </div>
              )}
            </div>
          </section>
        )}
      </main>

      {selectedMovie && (
        <MovieDetails 
          movie={customMovies.find(cm => cm.id === selectedMovie.id) || { ...selectedMovie, type: selectedMovie.type || 'movie' }} 
          onClose={() => setSelectedMovie(null)} 
          onGoHome={handleGoHome} 
        />
      )}
      
      {quickPlayMovie && (
        <VideoPlayer 
          videoUrl={quickPlayMovie.videoUrl || ''} 
          title={quickPlayMovie.title || quickPlayMovie.name || ''} 
          onClose={() => setQuickPlayMovie(null)} 
          onGoHome={handleGoHome} 
        />
      )}
      
      {showAdmin && (
        <AdminPortal 
          onClose={() => setShowAdmin(false)} 
          onGoHome={handleGoHome} 
          onAddMovie={(m) => {
            setCustomMovies(prev => {
              const updated = [m, ...prev.filter(x => x.id !== m.id)];
              localStorage.setItem('custom_movies', JSON.stringify(updated));
              return updated;
            });
          }} 
          onUpdateMovie={(m) => {
            setCustomMovies(prev => {
              const updated = prev.map(x => x.id === m.id ? m : x);
              localStorage.setItem('custom_movies', JSON.stringify(updated));
              return updated;
            });
          }} 
          onDeleteMovie={(id) => {
            if(confirm("Delete this content from your local library?")) {
              setCustomMovies(prev => {
                const updated = prev.filter(x => x.id !== id);
                localStorage.setItem('custom_movies', JSON.stringify(updated));
                return updated;
              });
            }
          }} 
          customMovies={customMovies} 
          systemMovies={allSystemMovies} 
        />
      )}
      
      {showDownloadModal && (
        <DownloadAppModal 
          onClose={() => setShowDownloadModal(false)} 
          onInstallNative={() => {}} 
          isInstallable={!!deferredPrompt} 
        />
      )}

      <footer className="py-20 px-12 border-t border-white/5 bg-black relative z-40" role="contentinfo">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-12 text-zinc-500 text-[10px]">
          <div className="space-y-4 text-center md:text-left">
            <h3 className="text-white font-black text-2xl tracking-tighter uppercase text-red-600">FreeFlix</h3>
            <p className="font-medium max-w-xs leading-relaxed uppercase tracking-widest text-zinc-400">Community-Powered Open Cinema.</p>
          </div>
          <nav className="flex gap-12 font-black uppercase tracking-widest text-zinc-400" aria-label="Footer Navigation">
            <button onClick={handleGoHome} className="hover:text-white transition-colors">Home</button>
            <button onClick={() => setShowAdmin(true)} className="hover:text-white transition-colors">Admin</button>
            <a href="mailto:baitechssl@gmail.com" className="hover:text-white transition-colors">Report</a>
          </nav>
        </div>
      </footer>
    </div>
  );
};

export default App;
