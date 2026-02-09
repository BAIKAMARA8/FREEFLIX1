import React from 'react';

interface DownloadAppModalProps {
  onClose: () => void;
  onInstallNative: () => void;
  isInstallable: boolean;
}

const DownloadAppModal: React.FC<DownloadAppModalProps> = ({ onClose, onInstallNative, isInstallable }) => {
  const platforms = [
    {
      name: 'Windows Desktop',
      icon: (
        <svg className="w-8 h-8" aria-hidden="true" fill="currentColor" viewBox="0 0 24 24">
          <path d="M0 3.449L9.75 2.1V11.4H0V3.449zm0 8.851h9.75v9.3L0 20.25v-7.95zM10.65 1.95L24 0v11.4h-13.35V1.95zm0 12.3H24v11.7l-13.35-1.95v-9.75z"/>
        </svg>
      ),
      description: 'Native FreeFlix.exe for Windows 10/11',
      action: 'Download EXE'
    },
    {
      name: 'Android Mobile',
      icon: (
        <svg className="w-8 h-8" aria-hidden="true" fill="currentColor" viewBox="0 0 24 24">
          <path d="M17.523 15.3414C17.523 16.2731 16.7647 17.0314 15.833 17.0314C14.9013 17.0314 14.143 16.2731 14.143 15.3414C14.143 14.4097 14.9013 13.6514 15.833 13.6514C16.7647 13.6514 17.523 14.4097 17.523 15.3414Z M9.857 15.3414C9.857 16.2731 9.0987 17.0314 8.167 17.0314C7.2353 17.0314 6.477 16.2731 6.477 15.3414C6.477 14.4097 7.2353 13.6514 8.167 13.6514C9.0987 13.6514 9.857 14.4097 9.857 15.3414Z M17.02 9.4262C16.9631 9.3248 16.8582 9.2618 16.7441 9.2618H7.2559C7.1418 9.2618 7.0369 9.3248 6.98 9.4262C6.3888 10.4851 6.0825 11.6919 6.0825 12.9167C6.0825 16.2212 8.7613 18.9 12 18.9C15.2387 18.9 17.9175 16.2212 17.9175 12.9167C17.9175 11.6919 17.6112 10.4851 17.02 9.4262Z"/>
        </svg>
      ),
      description: 'Optimized APK for all Android devices',
      action: 'Download APK'
    }
  ];

  return (
    <div 
        className="fixed inset-0 z-[70] flex items-center justify-center p-4 md:p-12 bg-black/90 backdrop-blur-xl animate-fade-in"
        role="dialog"
        aria-modal="true"
        aria-labelledby="download-modal-title"
    >
      <div className="bg-[#121212] w-full max-w-4xl rounded-[2.5rem] border border-white/5 shadow-[0_0_100px_rgba(229,9,20,0.15)] overflow-hidden relative">
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-8 right-8 p-3 bg-white/5 hover:bg-red-600 rounded-full transition-all text-white z-10"
          aria-label="Close modal"
        >
          <svg className="w-6 h-6" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/></svg>
        </button>

        <div className="grid md:grid-cols-2">
          {/* Left Column: Branding */}
          <div className="p-12 md:p-16 bg-gradient-to-br from-[#E50914] to-[#B20710] flex flex-col justify-center text-white space-y-6">
            <h2 id="download-modal-title" className="text-4xl md:text-5xl font-black uppercase tracking-tighter leading-tight">Stream Anywhere, Faster.</h2>
            <p className="text-lg font-medium opacity-90 leading-relaxed text-zinc-100">
              Get the FreeFlix app for the best experience. Offline viewing, 4K streaming, and instant notifications.
            </p>
            <div className="pt-4 flex flex-col gap-3" aria-label="App features">
              <div className="flex items-center gap-3 text-sm font-black uppercase tracking-widest">
                <span className="w-5 h-5 bg-white/20 rounded-full flex items-center justify-center text-[10px]" aria-hidden="true">✓</span>
                Ad-Free Experience
              </div>
              <div className="flex items-center gap-3 text-sm font-black uppercase tracking-widest">
                <span className="w-5 h-5 bg-white/20 rounded-full flex items-center justify-center text-[10px]" aria-hidden="true">✓</span>
                Low Data Usage
              </div>
              <div className="flex items-center gap-3 text-sm font-black uppercase tracking-widest">
                <span className="w-5 h-5 bg-white/20 rounded-full flex items-center justify-center text-[10px]" aria-hidden="true">✓</span>
                Background Playback
              </div>
            </div>
          </div>

          {/* Right Column: Platform Options */}
          <div className="p-10 md:p-14 space-y-8 flex flex-col justify-center bg-black">
            <div className="space-y-1">
              <h3 className="text-2xl font-black text-white uppercase tracking-tighter">Choose Platform</h3>
              <p className="text-zinc-400 text-xs font-bold uppercase tracking-widest">v5.2 Stable Release</p>
            </div>

            <div className="space-y-4">
              {/* Native Install Option */}
              <button 
                onClick={onInstallNative}
                className="w-full flex items-center justify-between p-5 bg-white text-black rounded-2xl group hover:scale-[1.02] transition-all shadow-xl active:scale-95"
                aria-label={isInstallable ? 'Install app instantly' : 'Open in Progressive Web App mode'}
              >
                <div className="flex items-center gap-4 text-left">
                   <div className="w-12 h-12 bg-black text-white rounded-xl flex items-center justify-center">
                    <svg className="w-7 h-7" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
                   </div>
                   <div>
                      <p className="font-black text-sm uppercase tracking-tighter">Direct Install</p>
                      <p className="text-[10px] font-bold opacity-60 uppercase">{isInstallable ? 'Instant Chrome/Edge Install' : 'Progressive Web App Mode'}</p>
                   </div>
                </div>
                <div className="w-10 h-10 border border-black/10 rounded-full flex items-center justify-center group-hover:bg-red-600 group-hover:text-white transition-colors">
                  <svg className="w-5 h-5" aria-hidden="true" fill="currentColor" viewBox="0 0 24 24"><path d="M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8-8-8z"/></svg>
                </div>
              </button>

              <div className="grid grid-cols-2 gap-4">
                {platforms.map((p, i) => (
                  <button key={i} className="flex flex-col items-center justify-center p-6 bg-zinc-900/50 hover:bg-zinc-800 border border-white/5 rounded-2xl text-center space-y-3 transition-all group active:scale-95" aria-label={`Install for ${p.name}`}>
                    <div className="text-zinc-400 group-hover:text-red-500 transition-colors">
                      {p.icon}
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-zinc-300">{p.action}</span>
                  </button>
                ))}
              </div>
              
              {/* iOS Note */}
              <div className="p-4 bg-zinc-900/30 rounded-xl border border-white/5 flex items-start gap-3" role="note">
                 <div className="p-1 bg-zinc-800 rounded text-blue-400">
                  <svg className="w-4 h-4" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                 </div>
                 <p className="text-[9px] text-zinc-400 leading-relaxed font-medium uppercase">
                   iOS users: Open Safari, tap Share <span className="text-white">↑</span> and select "Add to Home Screen" to install FreeFlix instantly.
                 </p>
              </div>
            </div>

            <div className="text-center pt-2">
               <button onClick={onClose} className="text-zinc-500 hover:text-white text-[10px] font-black uppercase tracking-widest transition-colors">Skip for now</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DownloadAppModal;