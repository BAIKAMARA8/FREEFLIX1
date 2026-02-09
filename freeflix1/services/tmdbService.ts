
import { Movie, MovieDetails, Season, Episode } from '../types';

/**
 * Custom error class for API related issues
 */
export class APIError extends Error {
  constructor(public message: string, public status: number) {
    super(message);
    this.name = 'APIError';
  }
}

// Helper to generate mock episodes
const generateEpisodes = (seasonNum: number, count: number): Episode[] => {
  return Array.from({ length: count }, (_, i) => ({
    id: `ep-${seasonNum}-${i + 1}`,
    episode_number: i + 1,
    title: `Chapter ${i + 1}`,
    overview: `This is the gripping description for episode ${i + 1} of season ${seasonNum}. The stakes have never been higher.`,
    videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
  }));
};

const MOCK_SERIES_SEASONS: Season[] = [
  {
    id: 's1',
    season_number: 1,
    name: 'Season 1',
    overview: 'The beginning of the end.',
    episodes: generateEpisodes(1, 9)
  }
];

// High-quality mock data featuring recent Trending Netflix-style content
const MOCK_MOVIES: Movie[] = [
  {
    id: 101,
    title: "Squid Game",
    overview: "Hundreds of cash-strapped players accept a strange invitation to compete in children's games. Inside, a tempting prize awaits with deadly high stakes. A survival game that has a whopping 45.6 billion-won prize at stake.",
    poster_path: "https://image.tmdb.org/t/p/w500/dDlE6_hDYrn0P0vYHWbWioFq9Ym.jpg",
    backdrop_path: "https://image.tmdb.org/t/p/original/2meXBsRMwYSbp7vpt7UpFToM3zn.jpg",
    release_date: "2021-09-17",
    vote_average: 8.7,
    type: 'series',
    seasons: MOCK_SERIES_SEASONS
  },
  {
    id: 102,
    title: "Stranger Things",
    overview: "When a young boy vanishes, a small town uncovers a mystery involving secret experiments, terrifying supernatural forces and one strange little girl.",
    poster_path: "https://image.tmdb.org/t/p/w500/49WJfev0moxmBEEp7ZpojqjPbzs.jpg",
    backdrop_path: "https://image.tmdb.org/t/p/original/56v2KjIuLle0hy1o8P6xyzBllzd.jpg",
    release_date: "2016-07-15",
    vote_average: 8.6,
    type: 'series',
    seasons: MOCK_SERIES_SEASONS
  },
  {
    id: 103,
    title: "Wednesday",
    overview: "Wednesday Addams is sent to Nevermore Academy, a bizarre boarding school where she attempts to master her emerging psychic ability, thwart a killing spree and solve the mystery that embroiled her parents 25 years ago.",
    poster_path: "https://image.tmdb.org/t/p/w500/9PFonB9REmbi0oh6S2spvQToZKm.jpg",
    backdrop_path: "https://image.tmdb.org/t/p/original/iH9v9LZqAVS7pC4uN0StD3CcZwi.jpg",
    release_date: "2022-11-23",
    vote_average: 8.5,
    type: 'series',
    seasons: MOCK_SERIES_SEASONS
  },
  {
    id: 104,
    title: "Extraction 2",
    overview: "Back from the brink of death, highly skilled commando Tyler Rake embarks on another dangerous mission: saving the imprisoned family of a ruthless Georgian gangster.",
    poster_path: "https://image.tmdb.org/t/p/w500/7RyHs7yYpSduUjH19ub1Tj9ArVM.jpg",
    backdrop_path: "https://image.tmdb.org/t/p/original/ffp3n29v9eT69p968666vR6vS.jpg",
    release_date: "2023-06-09",
    vote_average: 7.5,
    type: 'movie'
  },
  {
    id: 105,
    title: "The Night Agent",
    overview: "While monitoring an emergency line, a vigilant FBI agent answers a call that plunges him into a deadly conspiracy involving a mole at the White House.",
    poster_path: "https://image.tmdb.org/t/p/w500/x87889Arp7hXT997InIq9Yee9v7.jpg",
    backdrop_path: "https://image.tmdb.org/t/p/original/nTvMjbYvA1uYpCuMB8B95Wj66vA.jpg",
    release_date: "2023-03-23",
    vote_average: 7.8,
    type: 'series',
    seasons: MOCK_SERIES_SEASONS
  },
  {
    id: 106,
    title: "Glass Onion: A Knives Out Mystery",
    overview: "World-famous detective Benoit Blanc travels to Greece to peel back the layers of a mystery involving a new cast of colorful suspects.",
    poster_path: "https://image.tmdb.org/t/p/w500/vDGr1YdrlfbU9sWvAFfsJEuYLE.jpg",
    backdrop_path: "https://image.tmdb.org/t/p/original/vN79Y2rC7B146i78pY6X03G3vM.jpg",
    release_date: "2022-11-23",
    vote_average: 7.1,
    type: 'movie'
  },
  {
    id: 1,
    title: "Interstellar",
    overview: "The adventures of a group of explorers who make use of a newly discovered wormhole to surpass the limitations on human space travel.",
    poster_path: "https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6vCU6fsGvqsS5.jpg",
    backdrop_path: "https://image.tmdb.org/t/p/original/xJHbtUv98pY6EpI8S9m9r60Y89q.jpg",
    release_date: "2014-11-05",
    vote_average: 8.4,
    type: 'movie'
  }
];

export const fetchTrending = async (): Promise<Movie[]> => {
  await new Promise(r => setTimeout(r, 500));
  return [...MOCK_MOVIES].sort((a, b) => (b.id as number) - (a.id as number));
};

export const fetchTopRated = async (): Promise<Movie[]> => {
  return MOCK_MOVIES.filter(m => m.vote_average > 8.4);
};

export const fetchUpcoming = async (): Promise<Movie[]> => {
  return MOCK_MOVIES.filter(m => m.release_date?.startsWith('2023') || m.release_date?.startsWith('2024'));
};

export const fetchMovieDetails = async (id: number | string): Promise<MovieDetails | null> => {
  const movie = MOCK_MOVIES.find(m => m.id == id);
  if (!movie) return null;
  
  return {
    ...movie,
    runtime: 120,
    genres: [{ id: 1, name: "Drama" }, { id: 2, name: "Thriller" }],
    tagline: "Stream now on FreeFlix.",
    videos: { results: [] }
  };
};

export const searchMovies = async (query: string): Promise<Movie[]> => {
  if (!query) return [];
  return MOCK_MOVIES.filter(m => 
    (m.title || m.name || '').toLowerCase().includes(query.toLowerCase())
  );
};
