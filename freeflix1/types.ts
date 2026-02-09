
export interface Episode {
  id: string | number;
  episode_number: number;
  title: string;
  overview: string;
  videoUrl: string;
  still_path?: string;
  runtime?: number;
}

export interface Season {
  id: string | number;
  season_number: number;
  name: string;
  overview: string;
  episodes: Episode[];
  poster_path?: string;
}

export interface Movie {
  id: number | string;
  title: string;
  name?: string; // TV Shows use 'name'
  overview: string;
  poster_path: string;
  backdrop_path: string;
  release_date?: string;
  first_air_date?: string;
  vote_average: number;
  genre_ids?: number[];
  videoUrl?: string; // For movies
  type: 'movie' | 'series';
  seasons?: Season[]; // For series
}

export interface MovieDetails extends Movie {
  runtime?: number;
  genres: { id: number; name: string }[];
  tagline: string;
  videos: {
    results: {
      key: string;
      site: string;
      type: string;
    }[];
  };
}

export enum MovieCategory {
  TRENDING = 'Trending Now',
  TOP_RATED = 'Top Rated',
  UPCOMING = 'Upcoming',
  SEARCH = 'Search Results',
  ADMIN_UPLOADS = 'My Content',
  TV_SHOWS = 'TV Shows'
}
