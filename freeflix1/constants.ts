export const COLORS = {
  primary: '#E50914',
  primaryDark: '#B20710',
  background: '#141414',
  surface: '#181818',
  text: '#FFFFFF',
  textSecondary: '#B3B3B3'
};

export const TMDB_BASE_URL = 'https://api.themoviedb.org/3'; 
export const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/original'; 
export const POSTER_BASE_URL = 'https://image.tmdb.org/t/p/w500';

// API Key handled via process.env.API_KEY
export const TMDB_API_KEY = ''; 

export const VIDEO_MAPPING: Record<string | number, string> = {
  DEFAULT: 'https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
};