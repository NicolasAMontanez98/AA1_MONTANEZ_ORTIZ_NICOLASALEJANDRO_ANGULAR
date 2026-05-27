import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  CastMember,
  Genre,
  MovieDetail,
  MovieFilters,
  MovieImage,
  MovieListResponse,
} from '../models/movie.models';

interface GenreResponse {
  genres: Genre[];
}

interface CreditsResponse {
  cast: CastMember[];
}

interface ImagesResponse {
  backdrops: MovieImage[];
}

@Injectable({ providedIn: 'root' })
export class TmdbService {
  readonly imageBase = 'https://image.tmdb.org/t/p/w500';
  readonly backdropBase = 'https://image.tmdb.org/t/p/w1280';

  private readonly http = inject(HttpClient);
  private readonly apiKey = '77599cea0fcc19bc29428711d7c7caba';
  private readonly baseUrl = 'https://api.themoviedb.org/3';
  private readonly language = 'es-ES';

  getGenres(): Observable<GenreResponse> {
    return this.http.get<GenreResponse>(`${this.baseUrl}/genre/movie/list`, {
      params: this.baseParams(),
    });
  }

  getMovies(page = 1, filters: MovieFilters = {}): Observable<MovieListResponse> {
    let params = this.baseParams()
      .set('page', page)
      .set('sort_by', filters.sortBy || 'release_date.desc');

    if (filters.genreId) {
      params = params.set('with_genres', filters.genreId);
    }

    if (filters.year) {
      params = params.set('primary_release_year', filters.year);
    }

    return this.http.get<MovieListResponse>(`${this.baseUrl}/discover/movie`, { params });
  }

  searchMovies(query: string, page = 1, filters: MovieFilters = {}): Observable<MovieListResponse> {
    let params = this.baseParams()
      .set('query', query)
      .set('page', page);

    if (filters.year) {
      params = params.set('year', filters.year);
    }

    return this.http.get<MovieListResponse>(`${this.baseUrl}/search/movie`, { params });
  }

  getPopular(): Observable<MovieListResponse> {
    return this.getList('popular');
  }

  getTopRated(): Observable<MovieListResponse> {
    return this.getList('top_rated');
  }

  getNowPlaying(): Observable<MovieListResponse> {
    return this.getList('now_playing');
  }

  getMovieDetail(id: number | string): Observable<MovieDetail> {
    return this.http.get<MovieDetail>(`${this.baseUrl}/movie/${id}`, {
      params: this.baseParams(),
    });
  }

  getMovieCredits(id: number | string): Observable<CreditsResponse> {
    return this.http.get<CreditsResponse>(`${this.baseUrl}/movie/${id}/credits`, {
      params: this.baseParams(),
    });
  }

  getMovieImages(id: number | string): Observable<ImagesResponse> {
    return this.http.get<ImagesResponse>(`${this.baseUrl}/movie/${id}/images`, {
      params: this.baseParams(),
    });
  }

  posterUrl(path?: string | null): string {
    return path ? `${this.imageBase}${path}` : 'https://placehold.co/300x450?text=Sin+imagen';
  }

  backdropUrl(path: string): string {
    return `${this.backdropBase}${path}`;
  }

  private getList(type: 'popular' | 'top_rated' | 'now_playing'): Observable<MovieListResponse> {
    return this.http.get<MovieListResponse>(`${this.baseUrl}/movie/${type}`, {
      params: this.baseParams(),
    });
  }

  private baseParams(): HttpParams {
    return new HttpParams()
      .set('api_key', this.apiKey)
      .set('language', this.language);
  }
}
