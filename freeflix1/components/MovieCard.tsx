import React from 'react';
import { Movie } from '../types';
import { POSTER_BASE_URL } from '../constants';

interface MovieCardProps {
  movie: Movie;
  onSelect: (movie: Movie) => void;
}

const MovieCard: React.FC<MovieCardProps> = React.memo(({ movie, onSelect }) => {
  if (!movie.poster_path) return null;

  const imageUrl = movie.poster_path.startsWith('http') || movie.poster_path.startsWith('blob:')
    ? movie.poster_path 
    : `${POSTER_BASE_URL}${movie.poster_path}`;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelect(movie);
    }
  };

  return (
    <div 
      role="button"
      tabIndex={0}
      onClick={() => onSelect(movie)}
      onKeyDown={handleKeyDown}
      className="flex-none w-[130px] sm:w-[170px] md:w-[210px] cursor-pointer movie-card group outline-none"
      aria-label={`View details for ${movie.title || movie.name}`}
    >
      <div className="movie-card-container shadow-[0_8px_24px_rgba(0,0,0,0.5)]">
        <img 
          src={imageUrl} 
          alt="" // Descriptive text is provided in the aria-label of the container
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover transition-opacity duration-300 opacity-100 group-hover:opacity-30"
          loading="lazy"
          decoding="async"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'https://via.placeholder.com/500x750?text=No+Poster';
            (e.target as HTMLImageElement).classList.add('opacity-100');
          }}
        />
        
        {/* Hover Information Overlay */}
        <div className="absolute inset-0 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-200 p-4 text-center pointer-events-none transform-gpu" aria-hidden="true">
          <p className="font-black text-[10px] md:text-sm uppercase tracking-tighter leading-tight text-white drop-shadow-md">
            {movie.title || movie.name}
          </p>
          <div className="mt-2 flex items-center gap-1">
            <span className="text-green-500 text-[9px] font-black tracking-widest uppercase">
              {Math.round((movie.vote_average || 0) * 10)}% Match
            </span>
          </div>
          {movie.id?.toString().includes('custom') && (
            <span className="mt-2 text-[7px] font-black bg-red-600 text-white px-1.5 py-0.5 rounded-sm tracking-[0.2em] uppercase">UPLOAD</span>
          )}
        </div>
      </div>
    </div>
  );
});

export default MovieCard;