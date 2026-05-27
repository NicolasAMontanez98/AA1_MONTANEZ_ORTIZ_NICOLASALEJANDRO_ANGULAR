import { Injectable } from '@angular/core';
import { MovieFilters, MovieSummary, UserComment, UserReview } from '../models/movie.models';

@Injectable({ providedIn: 'root' })
export class StorageService {
  private readonly filtersKey = 'movieactivity_filters';
  private readonly favoritesKey = 'movieactivity_favorites';

  saveFilter(filters: MovieFilters): void {
    localStorage.setItem(this.filtersKey, JSON.stringify(filters));
  }

  getFilter(): MovieFilters {
    return this.readJson<MovieFilters>(this.filtersKey, {});
  }

  clearFilter(): void {
    localStorage.removeItem(this.filtersKey);
  }

  getFavorites(): MovieSummary[] {
    return this.readJson<MovieSummary[]>(this.favoritesKey, []);
  }

  addFavorite(movie: MovieSummary): void {
    const favorites = this.getFavorites();

    if (!favorites.some((movieItem) => movieItem.id === movie.id)) {
      localStorage.setItem(this.favoritesKey, JSON.stringify([...favorites, movie]));
    }
  }

  removeFavorite(movieId: number): void {
    const favorites = this.getFavorites().filter((movieItem) => movieItem.id !== movieId);
    localStorage.setItem(this.favoritesKey, JSON.stringify(favorites));
  }

  isFavorite(movieId: number): boolean {
    return this.getFavorites().some((movieItem) => movieItem.id === movieId);
  }

  getComments(movieId: number | string): UserComment[] {
    return this.readJson<UserComment[]>(`movieactivity_comments_${movieId}`, []);
  }

  addComment(movieId: number | string, comment: Pick<UserComment, 'author' | 'text'>): UserComment[] {
    const comments = this.getComments(movieId);
    const nextComments = [
      ...comments,
      { ...comment, id: Date.now(), date: new Date().toISOString() },
    ];

    localStorage.setItem(`movieactivity_comments_${movieId}`, JSON.stringify(nextComments));
    return nextComments;
  }

  deleteComment(movieId: number | string, commentId: number): UserComment[] {
    const comments = this.getComments(movieId).filter((comment) => comment.id !== commentId);
    localStorage.setItem(`movieactivity_comments_${movieId}`, JSON.stringify(comments));
    return comments;
  }

  getReview(movieId: number | string): UserReview | null {
    return this.readJson<UserReview | null>(`movieactivity_review_${movieId}`, null);
  }

  saveReview(movieId: number | string, review: UserReview): void {
    localStorage.setItem(`movieactivity_review_${movieId}`, JSON.stringify(review));
  }

  private readJson<T>(key: string, fallback: T): T {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) as T : fallback;
    } catch {
      return fallback;
    }
  }
}
