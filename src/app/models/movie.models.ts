export interface MovieSummary {
  id: number;
  title: string;
  poster_path: string | null;
  backdrop_path?: string | null;
  release_date: string;
  vote_average: number;
  overview?: string;
}

export interface Genre {
  id: number;
  name: string;
}

export interface MovieFilters {
  query?: string;
  genreId?: string;
  year?: string;
  sortBy?: string;
}

export interface MovieListResponse {
  page: number;
  results: MovieSummary[];
  total_pages: number;
}

export interface MovieDetail extends MovieSummary {
  runtime: number | null;
  tagline: string;
  genres: Genre[];
}

export interface CastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
}

export interface MovieImage {
  file_path: string;
}

export interface UserReview {
  rating: string;
  text: string;
  date: string;
}

export interface UserComment {
  id: number;
  author: string;
  text: string;
  date: string;
}
