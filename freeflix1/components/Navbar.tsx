import React, { useState, useEffect } from 'react';

interface NavbarProps {
  onSearch: (query: string) => void;
  onOpenAdmin: () => void;
  onGoHome: () => void;
  onDownloadApp: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ onSearch, onOpenAdmin, onGoHome, onDownloadApp }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchValue(val);
    onSearch(val);
  };

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      const offset = 80;
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = element.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  const handleReportCenter = () => {
    const subject = encodeURIComponent("Content Infringement Report");
    const body = encodeURIComponent("Dear FreeFlix Team,\n\nI would like to report content that infringes on rights. \n\nDetails:\n[Please provide details here]");
    window.location.href = `mailto:baitechssl@gmail.com?subject=${subject}&body=${body}`;
  };

  return (
    <nav 
      className={`fixed top-0 w-full z-40 transition-all duration-500 px-4 md:px-12 py-3 flex items-center justify-between ${isScrolled ? 'navbar-blur border-b border-white/5 shadow-2xl' : 'bg-gradient-to-b from-black/90 to-transparent'}`}
      role="navigation"
      aria-label="Main Navigation"
    >
      <div className="flex items-center gap-8">
        <button 
          onClick={onGoHome}
          className="text-3xl font-black text-[#E50914] tracking-tighter cursor-pointer hover:scale-105 transition-transform uppercase bg-transparent border-none outline-none focus:text-white"
          aria-label="FreeFlix Home"
        >
          FREEFLIX
        </button>
        <div className="hidden lg:flex gap-6 text-[10px] font-black tracking-widest uppercase">
          <button onClick={onGoHome} className="text-white hover:text-red-500 transition-colors">Home</button>
          <button onClick={() => scrollToSection('trending')} className="text-zinc-400 hover:text-white transition-colors">Trending</button>
          <button onClick={() => scrollToSection('top-rated')} className="text-zinc-400 hover:text-white transition-colors">Top Rated</button>
          <button onClick={onDownloadApp} className="relative text-zinc-400 hover:text-white transition-colors flex items-center gap-1.5 group">
            Download
            <span className="w-1.5 h-1.5 bg-red-600 rounded-full animate-pulse group-hover:scale-125 transition-transform" aria-hidden="true"></span>
          </button>
        </div>
      </div>
      
      <div className="flex items-center gap-6">
        <div className="relative group hidden sm:block">
          <label htmlFor="nav-search" className="sr-only">Search catalog</label>
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-zinc-500 group-focus-within:text-white transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input 
            id="nav-search"
            type="search" 
            placeholder="Search catalog..."
            value={searchValue}
            onChange={handleChange}
            className="bg-black/40 border border-white/10 rounded-xl pl-10 pr-4 py-2 w-48 md:w-64 focus:w-80 focus:bg-black focus:border-red-600 transition-all outline-none text-xs font-bold placeholder:text-zinc-600 placeholder:uppercase placeholder:tracking-widest"
          />
        </div>

        <div className="relative">
          <button 
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="group relative w-10 h-10 rounded-xl bg-zinc-800 flex items-center justify-center cursor-pointer hover:ring-2 ring-red-600 transition-all overflow-hidden shadow-2xl active:scale-95"
            aria-label="Profile Menu"
            aria-haspopup="true"
            aria-expanded={showProfileMenu}
          >
            <img src="https://occ-0-1168-299.1.nflxso.net/dnm/api/v6/K6hjPJd6cR6FpVELC5Pd6ovHRSk/AAAABdpkabKqQAIn_MgRMXKoWnCwZ6SjdbzS393zb04QPX9zSXYG3N-S9XQ961O3l8F4E6OQ_rW-E4B-8E0mIAnuBtoVvNIdp2M.png?r=bd8" alt="" aria-hidden="true" className="w-full h-full object-cover opacity-80 group-hover:opacity-100" />
            
            {/* Padlock overlay for Admin Identity */}
            <div className="absolute inset-0 bg-red-600/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
               <svg className="w-4 h-4 text-white drop-shadow-lg" fill="currentColor" viewBox="0 0 20 20">
                 <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
               </svg>
            </div>
          </button>

          {showProfileMenu && (
            <div 
              className="absolute right-0 mt-4 w-56 bg-[#181818] border border-white/10 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] py-3 animate-fade-in backdrop-blur-3xl"
              role="menu"
            >
              <div className="px-4 py-2 border-b border-white/5 mb-2">
                 <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Active Profile</p>
                 <p className="text-xs font-black text-white uppercase tracking-tighter">Premium Member</p>
              </div>
              <button 
                role="menuitem"
                onClick={() => { onGoHome(); setShowProfileMenu(false); }} 
                className="w-full text-left px-4 py-3 text-[10px] font-black uppercase tracking-widest text-zinc-300 hover:bg-white/5 hover:text-white transition-all"
              >
                Dashboard
              </button>
              <button 
                role="menuitem"
                onClick={() => { onDownloadApp(); setShowProfileMenu(false); }} 
                className="w-full text-left px-4 py-3 text-[10px] font-black uppercase tracking-widest text-zinc-300 hover:bg-white/5 hover:text-white transition-all flex items-center justify-between group"
              >
                Offline Files
                <svg className="w-3 h-3 text-red-600 group-hover:translate-y-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
                </svg>
              </button>
              <button 
                role="menuitem"
                onClick={() => { handleReportCenter(); setShowProfileMenu(false); }} 
                className="w-full text-left px-4 py-3 text-[10px] font-black uppercase tracking-widest text-red-500 hover:bg-red-600/10 transition-all"
              >
                Security & Report
              </button>
              <div className="my-2 border-t border-white/5" aria-hidden="true" />
              <button 
                role="menuitem"
                onClick={() => { onOpenAdmin(); setShowProfileMenu(false); }}
                className="w-full text-left px-4 py-3 text-[10px] font-black uppercase tracking-widest text-zinc-500 hover:text-red-600 hover:bg-red-600/5 transition-all flex items-center gap-2"
              >
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" /></svg>
                Secure Admin
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;