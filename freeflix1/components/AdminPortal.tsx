
import React, { useState, useRef, useMemo, useEffect } from 'react';
import { Movie, Season, Episode } from '../types';

interface AdminPortalProps {
  onClose: () => void;
  onGoHome: () => void;
  onAddMovie: (movie: Movie) => void;
  onUpdateMovie: (movie: Movie) => void;
  onDeleteMovie: (id: string | number) => void;
  customMovies: Movie[];
  systemMovies: Movie[]; 
}

const ADMIN_PASSWORD = 'FREEADMIN2025';

const AdminPortal: React.FC<AdminPortalProps> = ({ onClose, onGoHome, onAddMovie, onUpdateMovie, onDeleteMovie, customMovies, systemMovies }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isEditingId, setIsEditingId] = useState<string | number | null>(null);
  const [contentType, setContentType] = useState<'movie' | 'series' | null>(null);
  const [contentSearchQuery, setContentSearchQuery] = useState('');
  
  const portalRef = useRef<HTMLDivElement>(null);
  const posterInputRef = useRef<HTMLInputElement>(null);
  const backdropInputRef = useRef<HTMLInputElement>(null);
  const seasonPosterRefs = useRef<{ [key: string]: HTMLInputElement | null }>({});
  const episodeStillRefs = useRef<{ [key: string]: HTMLInputElement | null }>({});
  const seriesArchitectRef = useRef<HTMLDivElement>(null);

  const [formData, setFormData] = useState({
    title: '',
    overview: '',
    poster_path: '',
    backdrop_path: '',
    videoUrl: '',
    first_air_date: new Date().toISOString().split('T')[0],
    seasons: [] as Season[]
  });

  const filteredCustom = useMemo(() => {
    return customMovies.filter(m => 
      (m.title || m.name || '').toLowerCase().includes(contentSearchQuery.toLowerCase())
    );
  }, [customMovies, contentSearchQuery]);

  useEffect(() => {
    if (portalRef.current) {
        portalRef.current.focus();
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      setIsAuthenticated(true);
      setError('');
    } else {
      setError('Invalid Access Key');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'poster' | 'backdrop') => {
    const file = e.target.files?.[0];
    if (!file) return;
    const localUrl = URL.createObjectURL(file);
    setFormData(prev => ({ 
      ...prev, 
      [type === 'poster' ? 'poster_path' : 'backdrop_path']: localUrl 
    }));
  };

  const handleSeasonPosterUpload = (e: React.ChangeEvent<HTMLInputElement>, seasonIdx: number) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const localUrl = URL.createObjectURL(file);
    const updated = [...formData.seasons];
    updated[seasonIdx].poster_path = localUrl;
    setFormData({ ...formData, seasons: updated });
  };

  const handleEpisodeStillUpload = (e: React.ChangeEvent<HTMLInputElement>, seasonIdx: number, epIdx: number) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const localUrl = URL.createObjectURL(file);
    const updated = [...formData.seasons];
    updated[seasonIdx].episodes[epIdx].still_path = localUrl;
    setFormData({ ...formData, seasons: updated });
  };

  const addSeason = () => {
    const newSeasonNum = formData.seasons.length + 1;
    const newSeason: Season = {
      id: `season-${Date.now()}`,
      season_number: newSeasonNum,
      name: `Season ${newSeasonNum}`,
      overview: '',
      episodes: [],
      poster_path: ''
    };
    setFormData({ ...formData, seasons: [...formData.seasons, newSeason] });
    setTimeout(() => seriesArchitectRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
  };

  const removeSeason = (index: number) => {
    const updated = [...formData.seasons];
    updated.splice(index, 1);
    setFormData({ ...formData, seasons: updated });
  };

  const addEpisode = (seasonIndex: number) => {
    const newSeasons = [...formData.seasons];
    const newEpNum = newSeasons[seasonIndex].episodes.length + 1;
    const newEpisode: Episode = {
      id: `ep-${Date.now()}`,
      episode_number: newEpNum,
      title: `Episode ${newEpNum}`,
      overview: '',
      videoUrl: '',
      still_path: '',
      runtime: 45
    };
    newSeasons[seasonIndex].episodes.push(newEpisode);
    setFormData({ ...formData, seasons: newSeasons });
  };

  const removeEpisode = (sIdx: number, eIdx: number) => {
    const updated = [...formData.seasons];
    updated[sIdx].episodes.splice(eIdx, 1);
    updated[sIdx].episodes = updated[sIdx].episodes.map((ep, idx) => ({
      ...ep,
      episode_number: idx + 1
    }));
    setFormData({ ...formData, seasons: updated });
  };

  const updateEpisode = (seasonIndex: number, epIndex: number, field: keyof Episode, value: any) => {
    const newSeasons = [...formData.seasons];
    newSeasons[seasonIndex].episodes[epIndex] = {
      ...newSeasons[seasonIndex].episodes[epIndex],
      [field]: value
    };
    setFormData({ ...formData, seasons: newSeasons });
  };

  const updateSeason = (seasonIndex: number, field: keyof Season, value: any) => {
    const newSeasons = [...formData.seasons];
    newSeasons[seasonIndex] = {
      ...newSeasons[seasonIndex],
      [field]: value
    };
    setFormData({ ...formData, seasons: newSeasons });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contentType) return alert("Please select a content type first");
    if (!formData.title) return alert("Please enter a title");
    
    const movieData: Movie = { 
      ...formData, 
      id: isEditingId || `custom-${Date.now()}`, 
      type: contentType,
      name: contentType === 'series' ? formData.title : undefined,
      title: contentType === 'movie' ? formData.title : '',
      release_date: contentType === 'movie' ? formData.first_air_date : undefined,
      first_air_date: contentType === 'series' ? formData.first_air_date : undefined,
      vote_average: 10.0 
    };
    onAddMovie(movieData); 
    setFormData({ title: '', overview: '', poster_path: '', backdrop_path: '', videoUrl: '', first_air_date: new Date().toISOString().split('T')[0], seasons: [] });
    setIsEditingId(null);
    setContentType(null);
    alert("Title Deployment Successful!");
  };

  const handleSelectToEdit = (m: Movie) => {
    setIsEditingId(m.id);
    setFormData({
      title: m.title || m.name || '',
      overview: m.overview,
      poster_path: m.poster_path,
      backdrop_path: m.backdrop_path,
      videoUrl: m.videoUrl || '',
      first_air_date: m.first_air_date || m.release_date || new Date().toISOString().split('T')[0],
      seasons: m.seasons || []
    });
    setContentType(m.type);
    if (portalRef.current) portalRef.current.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!isAuthenticated) {
    return (
      <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black" role="dialog" aria-modal="true">
        <div className="absolute inset-0 opacity-40 pointer-events-none overflow-hidden">
            <img src="https://image.tmdb.org/t/p/original/2meXBsRMwYSbp7vpt7UpFToM3zn.jpg" className="w-full h-full object-cover scale-110 blur-xl" alt="" />
        </div>
        <form onSubmit={handleLogin} className="w-full max-w-md space-y-12 relative z-10 bg-zinc-900/40 backdrop-blur-3xl p-12 rounded-[3rem] border border-white/10 shadow-2xl">
           <div className="text-center space-y-6">
             <div className="flex justify-center">
                <div className="relative w-24 h-24 bg-black/60 rounded-[2rem] border border-red-600/40 flex items-center justify-center shadow-2xl">
                    <svg className="w-12 h-12 text-red-600" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" /></svg>
                </div>
             </div>
             <h2 className="text-4xl font-black uppercase italic tracking-tighter text-white">SECURE <span className="text-red-600">ADMIN</span></h2>
           </div>
           <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-black/40 border border-white/10 p-6 rounded-[1.5rem] text-center text-xl tracking-[0.5em] outline-none focus:border-red-600 transition-all text-white" placeholder="••••••••" />
           <button className="w-full bg-red-600 p-6 rounded-[1.5rem] font-black uppercase tracking-widest hover:bg-red-700 transition-all text-white shadow-xl">AUTHENTICATE</button>
           <button type="button" onClick={onGoHome} className="w-full text-zinc-500 hover:text-white font-black text-[10px] uppercase tracking-widest mt-4">Return to Dashboard</button>
        </form>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/95 backdrop-blur-xl overflow-y-auto pt-24 pb-24" role="dialog" aria-modal="true" ref={portalRef} tabIndex={-1}>
      <div className="bg-[#0f0f0f] w-full max-w-7xl rounded-[3.5rem] p-10 md:p-14 border border-white/5 shadow-2xl relative">
        <button onClick={onClose} className="absolute top-10 right-10 p-4 bg-white/5 hover:bg-red-600 rounded-full transition-all text-white shadow-xl z-20">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12"/></svg>
        </button>

        {!contentType ? (
          <div className="py-20 space-y-20 animate-fade-in">
            <div className="text-center space-y-4">
              <h2 className="text-6xl font-black uppercase italic tracking-tighter text-white">SELECT <span className="text-red-600">DISTRIBUTION</span></h2>
              <p className="text-zinc-500 font-black uppercase tracking-[0.5em] text-xs">What type of content are you deploying today?</p>
            </div>
            
            <div className="grid md:grid-cols-2 gap-10 max-w-5xl mx-auto">
              <button 
                onClick={() => setContentType('movie')}
                className="group relative bg-zinc-900/50 p-12 rounded-[4rem] border border-white/5 hover:border-white/20 transition-all text-left space-y-8 overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-bl-[4rem] flex items-center justify-center text-zinc-800 group-hover:bg-white group-hover:text-black transition-all">
                  <svg className="w-12 h-12" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm3 2h6v4H7V5zm8 8v2h1v-2h-1zm-2-2H7v4h6v-4zm2 0h1V9h-1v2zm1-2V5h-1v4h1z" clipRule="evenodd" /></svg>
                </div>
                <div className="space-y-2">
                  <h3 className="text-4xl font-black uppercase tracking-tighter text-white italic">SINGLE <span className="text-zinc-500">MOVIE</span></h3>
                  <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest leading-relaxed">Publish a standalone film with a single direct video stream link.</p>
                </div>
                <div className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center text-white group-hover:bg-white group-hover:text-black transition-all">
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M12.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                </div>
              </button>

              <button 
                onClick={() => setContentType('series')}
                className="group relative bg-red-600/10 p-12 rounded-[4rem] border border-red-600/20 hover:border-red-600/50 transition-all text-left space-y-8 overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-red-600/10 rounded-bl-[4rem] flex items-center justify-center text-red-600 group-hover:bg-red-600 group-hover:text-white transition-all">
                  <svg className="w-12 h-12" fill="currentColor" viewBox="0 0 20 20"><path d="M7 3a1 1 0 000 2h6a1 1 0 100-2H7zM4 7a1 1 0 011-1h10a1 1 0 110 2H5a1 1 0 01-1-1zM2 11a2 2 0 012-2h12a2 2 0 012 2v4a2 2 0 01-2 2H4a2 2 0 01-2-2v-4z" /></svg>
                </div>
                <div className="space-y-2">
                  <h3 className="text-4xl font-black uppercase tracking-tighter text-white italic">TV <span className="text-red-600">SERIES</span></h3>
                  <p className="text-red-600/60 text-[10px] font-black uppercase tracking-widest leading-relaxed">Build a complex library of multiple seasons and individual episodes.</p>
                </div>
                <div className="w-12 h-12 rounded-full border border-red-600/20 flex items-center justify-center text-red-600 group-hover:bg-red-600 group-hover:text-white transition-all">
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M12.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                </div>
              </button>
            </div>
            
            <div className="flex justify-center">
               <button onClick={onGoHome} className="text-[10px] font-black uppercase tracking-[0.5em] text-zinc-700 hover:text-white transition-colors">Abort Terminal Session</button>
            </div>
          </div>
        ) : (
          <div className="mt-4 space-y-16 animate-fade-in">
            <header className="flex flex-col md:flex-row justify-between items-end gap-6">
              <div className="space-y-2">
                <button onClick={() => setContentType(null)} className="text-[9px] font-black text-red-600 uppercase tracking-widest hover:text-white flex items-center gap-2 mb-4 group">
                  <svg className="w-3 h-3 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7"/></svg>
                  Switch Content Type
                </button>
                <h2 className="text-5xl md:text-6xl font-black uppercase tracking-tighter text-white italic leading-none">
                  {contentType === 'series' ? 'SERIES' : 'MOVIE'} <span className="text-red-600">ARCHITECT</span>
                </h2>
              </div>
              <p className="text-zinc-600 font-black uppercase tracking-widest text-[10px]">Registry ID: {isEditingId || 'NEW_ENTRY'}</p>
            </header>

            <div className="grid lg:grid-cols-5 gap-16">
              <div className="lg:col-span-3 space-y-12">
                <form onSubmit={handleSubmit} className="space-y-12">
                  
                  {/* METADATA BLOCK */}
                  <div className="bg-zinc-900/20 p-10 rounded-[3rem] border border-white/5 space-y-10">
                    <h3 className="text-xl font-black uppercase text-white tracking-tighter flex items-center gap-3">
                      <span className="w-6 h-6 rounded bg-red-600 flex items-center justify-center text-[10px]">1</span>
                      Master Metadata
                    </h3>
                    
                    <div className="grid md:grid-cols-2 gap-8">
                      <div className="space-y-2">
                        <label className="text-[9px] font-black uppercase tracking-widest text-zinc-600 ml-4">Title Name</label>
                        <input value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="e.g. Breaking Bad" required className="w-full bg-black p-6 rounded-2xl border border-white/5 outline-none focus:border-red-600 text-white font-black uppercase text-sm" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[9px] font-black uppercase tracking-widest text-zinc-600 ml-4">Distribution Date</label>
                        <input type="date" value={formData.first_air_date} onChange={e => setFormData({...formData, first_air_date: e.target.value})} className="w-full bg-black p-6 rounded-2xl border border-white/5 outline-none focus:border-red-600 text-white uppercase text-xs" />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[9px] font-black uppercase tracking-widest text-zinc-600 ml-4">Content Synopsis</label>
                      <textarea value={formData.overview} onChange={e => setFormData({...formData, overview: e.target.value})} placeholder="Master description..." className="w-full bg-black p-6 rounded-2xl h-32 border border-white/5 resize-none outline-none focus:border-red-600 text-white font-medium text-sm" />
                    </div>

                    {contentType === 'movie' && (
                      <div className="space-y-2 p-8 bg-red-600/5 rounded-[2rem] border border-red-600/10">
                        <label className="text-[9px] font-black uppercase tracking-widest text-red-600 ml-4">Video Stream URL (.mp4 / HLS)</label>
                        <input value={formData.videoUrl} onChange={e => setFormData({...formData, videoUrl: e.target.value})} placeholder="Direct mp4 source" required className="w-full bg-black p-6 rounded-2xl border border-white/5 outline-none focus:border-red-600 text-white text-xs font-mono" />
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-8">
                      <div className="space-y-4">
                        <button type="button" onClick={() => posterInputRef.current?.click()} className="w-full bg-zinc-800/50 p-6 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-white hover:text-black transition-all">Upload Poster</button>
                        {formData.poster_path && <img src={formData.poster_path} className="w-full aspect-[2/3] object-cover rounded-3xl border border-white/10 shadow-2xl" alt="" />}
                      </div>
                      <div className="space-y-4">
                        <button type="button" onClick={() => backdropInputRef.current?.click()} className="w-full bg-zinc-800/50 p-6 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-white hover:text-black transition-all">Upload Backdrop</button>
                        {formData.backdrop_path && <img src={formData.backdrop_path} className="w-full aspect-[16/9] object-cover rounded-3xl border border-white/10 shadow-2xl" alt="" />}
                      </div>
                    </div>
                    
                    <input type="file" ref={posterInputRef} className="hidden" accept="image/*" onChange={e => handleFileUpload(e, 'poster')} />
                    <input type="file" ref={backdropInputRef} className="hidden" accept="image/*" onChange={e => handleFileUpload(e, 'backdrop')} />
                  </div>

                  {/* SERIES BUILDER - THIS IS THE SECTION YOU ARE LOOKING FOR */}
                  {contentType === 'series' && (
                    <div ref={seriesArchitectRef} className="bg-red-600/5 p-10 rounded-[4rem] border border-red-600/20 space-y-12 scroll-mt-24">
                      <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                        <h3 className="text-3xl font-black uppercase italic text-white flex items-center gap-4">
                          <span className="w-8 h-8 rounded bg-red-600 flex items-center justify-center text-xs">2</span>
                          Season Distribution
                        </h3>
                        <button type="button" onClick={addSeason} className="bg-white text-black px-10 py-5 rounded-[2rem] text-[10px] font-black uppercase tracking-widest hover:bg-red-600 hover:text-white transition-all shadow-2xl active:scale-95">
                          + Add New Season
                        </button>
                      </div>
                      
                      <div className="space-y-20">
                          {formData.seasons.map((season, sIdx) => (
                          <div key={season.id} className="bg-black/80 p-12 rounded-[4rem] border border-white/10 space-y-12 relative group/season shadow-2xl">
                              <button type="button" onClick={() => removeSeason(sIdx)} className="absolute top-10 right-10 text-zinc-800 hover:text-red-600 transition-colors opacity-0 group-hover/season:opacity-100">
                                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12"/></svg>
                              </button>
                              
                              <div className="flex flex-col md:flex-row gap-12">
                                  <div className="shrink-0">
                                    <div className="w-44 h-64 bg-zinc-900 rounded-[2.5rem] border border-white/5 overflow-hidden relative cursor-pointer group/seasonposter shadow-2xl" onClick={() => seasonPosterRefs.current[season.id]?.click()}>
                                      {season.poster_path ? <img src={season.poster_path} className="w-full h-full object-cover" /> : <div className="w-full h-full flex flex-col items-center justify-center text-[9px] font-black text-zinc-700 uppercase p-8 text-center leading-relaxed">UPLOAD SEASON POSTER</div>}
                                      <input type="file" ref={el => seasonPosterRefs.current[season.id] = el} className="hidden" accept="image/*" onChange={e => handleSeasonPosterUpload(e, sIdx)} />
                                    </div>
                                  </div>
                                  
                                  <div className="flex-1 space-y-8">
                                    <input 
                                      value={season.name} 
                                      onChange={e => updateSeason(sIdx, 'name', e.target.value)} 
                                      className="bg-transparent font-black text-red-600 uppercase tracking-widest text-4xl outline-none focus:text-white transition-colors w-full border-b border-white/5 pb-4"
                                    />
                                    <textarea 
                                      value={season.overview} 
                                      onChange={e => updateSeason(sIdx, 'overview', e.target.value)} 
                                      placeholder="Season synopsis..."
                                      className="w-full bg-white/5 p-8 rounded-[2rem] text-sm font-medium text-zinc-400 outline-none border border-white/5 resize-none h-28"
                                    />
                                    <div className="flex justify-between items-center p-4 bg-white/5 rounded-3xl">
                                       <span className="text-[10px] font-black text-zinc-500 uppercase ml-4">{season.episodes.length} Episodes Cataloged</span>
                                       <button type="button" onClick={() => addEpisode(sIdx)} className="bg-red-600 hover:bg-white hover:text-black text-white px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all">
                                        + Add Episode
                                      </button>
                                    </div>
                                  </div>
                              </div>
                              
                              <div className="space-y-8 pt-10 border-t border-white/5">
                                  {season.episodes.map((ep, eIdx) => (
                                  <div key={ep.id} className="p-10 bg-white/5 rounded-[3rem] border border-white/5 hover:bg-white/10 transition-all flex flex-col md:flex-row gap-12 relative group/episode">
                                      <button type="button" onClick={() => removeEpisode(sIdx, eIdx)} className="absolute top-8 right-8 text-zinc-800 hover:text-red-500 transition-colors opacity-0 group-hover/episode:opacity-100"><svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" /></svg></button>
                                      
                                      <div className="shrink-0 space-y-4">
                                          <div className="w-56 aspect-video bg-black rounded-[2rem] border border-white/10 overflow-hidden relative cursor-pointer group/epstill shadow-xl" onClick={() => episodeStillRefs.current[ep.id]?.click()}>
                                              {ep.still_path ? <img src={ep.still_path} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-[8px] font-black text-zinc-800">EPISODE STILL</div>}
                                              <input type="file" ref={el => episodeStillRefs.current[ep.id] = el} className="hidden" accept="image/*" onChange={e => handleEpisodeStillUpload(e, sIdx, eIdx)} />
                                          </div>
                                          <input type="number" placeholder="Mins" value={ep.runtime || ''} onChange={e => updateEpisode(sIdx, eIdx, 'runtime', Number(e.target.value))} className="w-full bg-transparent text-center text-white font-black text-xs outline-none border-b border-white/5" />
                                      </div>

                                      <div className="flex-1 space-y-8">
                                          <div className="flex items-center gap-6">
                                            <span className="text-3xl font-black text-red-600 italic">#{ep.episode_number}</span>
                                            <input value={ep.title} onChange={e => updateEpisode(sIdx, eIdx, 'title', e.target.value)} placeholder="Episode Title" className="flex-1 bg-transparent text-white font-black text-xl uppercase outline-none focus:text-red-500 transition-colors border-b border-white/5 pb-2" />
                                          </div>
                                          <input value={ep.videoUrl} onChange={e => updateEpisode(sIdx, eIdx, 'videoUrl', e.target.value)} placeholder="STREAM URL (.mp4)" className="w-full bg-black p-5 rounded-2xl border border-white/5 text-[11px] font-mono text-red-500 focus:text-white outline-none transition-colors shadow-inner" />
                                      </div>
                                  </div>
                                  ))}
                                  {season.episodes.length === 0 && (
                                    <div className="py-20 text-center bg-white/5 rounded-[4rem] border border-dashed border-white/10">
                                      <p className="text-[11px] font-black text-zinc-700 uppercase tracking-widest">Season Library Empty</p>
                                    </div>
                                  )}
                              </div>
                          </div>
                          ))}

                          {formData.seasons.length === 0 && (
                            <div className="py-32 text-center bg-zinc-900/60 rounded-[5rem] border border-dashed border-red-600/30">
                               <button type="button" onClick={addSeason} className="bg-red-600 text-white px-16 py-6 rounded-[2.5rem] font-black uppercase tracking-[0.2em] hover:bg-red-700 transition-all shadow-2xl active:scale-95">
                                 INITIALIZE SEASON 1
                               </button>
                            </div>
                          )}
                      </div>
                    </div>
                  )}

                  <div className="pt-16">
                      <button type="submit" className="w-full bg-red-600 p-12 rounded-[4rem] font-black uppercase tracking-[0.3em] hover:bg-red-700 transition-all shadow-2xl text-white text-3xl active:scale-95 border-b-8 border-black/30">
                          {isEditingId ? 'UPDATE DEPLOYMENT' : 'PUBLISH TO FREEFLIX'}
                      </button>
                  </div>
                </form>
              </div>

              <div className="lg:col-span-2">
                <div className="bg-[#151515] p-12 rounded-[4rem] border border-white/5 space-y-12 sticky top-32 shadow-2xl">
                  <header>
                    <p className="text-3xl font-black text-white italic">MY <span className="text-red-600">ARCHIVE</span></p>
                    <p className="text-[10px] font-black text-zinc-600 uppercase tracking-widest mt-2">{customMovies.length} Active Records</p>
                  </header>
                  <div className="space-y-6 max-h-[650px] overflow-y-auto pr-6 custom-scrollbar">
                    {filteredCustom.map(m => (
                      <div key={m.id} className="flex items-center gap-6 p-6 bg-black rounded-[2.5rem] border border-white/5 group hover:border-red-600/50 transition-all transform hover:-translate-x-3 shadow-xl">
                        <img src={m.poster_path} className="w-16 h-24 object-cover rounded-2xl" alt="" />
                        <div className="flex-1 min-w-0">
                          <p className="font-black text-[14px] uppercase truncate text-white leading-tight mb-2">{m.title || m.name}</p>
                          <span className={`text-[8px] font-black uppercase tracking-widest px-2.5 py-1.5 rounded ${m.type === 'series' ? 'bg-red-600 text-white shadow-lg shadow-red-600/20' : 'bg-white/10 text-zinc-400'}`}>{m.type}</span>
                        </div>
                        <div className="flex flex-col gap-3">
                          <button onClick={() => handleSelectToEdit(m)} className="p-4 bg-white/5 hover:bg-white hover:text-black rounded-2xl transition-all">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                          </button>
                          <button onClick={() => onDeleteMovie(m.id)} className="p-4 bg-white/5 hover:bg-red-600 rounded-2xl transition-all text-white">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPortal;
