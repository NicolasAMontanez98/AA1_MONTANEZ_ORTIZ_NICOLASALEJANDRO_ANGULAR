import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Genre, MovieFilters, MovieSummary } from '../../models/movie.models';
import { StorageService } from '../../services/storage.service';
import { ThemeService } from '../../services/theme.service';
import { TmdbService } from '../../services/tmdb.service';
import { FooterComponent } from '../../shared/footer/footer.component';

type MovieListType = 'popular' | 'top_rated' | 'now_playing';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, FooterComponent],
  templateUrl: './home.component.html',
})
export class HomeComponent implements OnInit {
  genres: Genre[] = [];
  filters: MovieFilters = {};
  movies: MovieSummary[] = [];
  favorites: MovieSummary[] = [];
  currentPage = 1;
  totalPages = 1;
  isLoading = false;
  errorMessage = '';
  activeView: 'movies' | 'favorites' = 'movies';
  modalOpen = false;
  modalLoading = false;
  modalTitle = 'películas';
  modalMovies: MovieSummary[] = [];

  readonly sortOptions = [
    { value: 'release_date.desc', label: 'Más recientes' },
    { value: 'release_date.asc', label: 'Más antiguas' },
    { value: 'popularity.desc', label: 'Más populares' },
    { value: 'vote_average.desc', label: 'Mejor valoradas' },
  ];

  private readonly tmdb = inject(TmdbService);
  private readonly storage = inject(StorageService);
  private readonly theme = inject(ThemeService);
  private readonly router = inject(Router);

  ngOnInit(): void {
    this.filters = {
      sortBy: 'release_date.desc',
      ...this.storage.getFilter(),
    };
    this.loadGenres();
    this.loadMovies();
    this.refreshFavorites();
  }

  get themeLabel(): string {
    return this.theme.theme === 'dark' ? 'Claro' : 'Oscuro';
  }

  toggleTheme(): void {
    this.theme.toggleTheme();
  }

  applyFilters(): void {
    this.activeView = 'movies';
    this.storage.saveFilter(this.cleanFilters(this.filters));
    this.loadMovies();
  }

  clearFilters(): void {
    this.filters = { sortBy: 'release_date.desc' };
    this.storage.clearFilter();
    this.activeView = 'movies';
    this.loadMovies();
  }

  loadMore(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage += 1;
      this.loadMovies(true);
    }
  }

  showFavorites(): void {
    this.activeView = 'favorites';
    this.refreshFavorites();
  }

  showMovies(): void {
    this.activeView = 'movies';
  }

  openDetail(movieId: number): void {
    this.router.navigate(['/detail', movieId]);
  }

  isFavorite(movieId: number): boolean {
    return this.storage.isFavorite(movieId);
  }

  toggleFavorite(movie: MovieSummary, event?: Event): void {
    event?.stopPropagation();

    if (this.storage.isFavorite(movie.id)) {
      this.storage.removeFavorite(movie.id);
    } else {
      this.storage.addFavorite(this.toFavorite(movie));
    }

    this.refreshFavorites();
  }

  removeFavorite(movieId: number, event: Event): void {
    event.stopPropagation();
    this.storage.removeFavorite(movieId);
    this.refreshFavorites();
  }

  openMovieList(type: MovieListType): void {
    const labels: Record<MovieListType, string> = {
      popular: 'películas populares',
      top_rated: 'Mejor valoradas',
      now_playing: 'En cartelera ahora',
    };
    const requests = {
      popular: () => this.tmdb.getPopular(),
      top_rated: () => this.tmdb.getTopRated(),
      now_playing: () => this.tmdb.getNowPlaying(),
    };

    this.modalTitle = labels[type];
    this.modalMovies = [];
    this.modalOpen = true;
    this.modalLoading = true;

    requests[type]()
      .pipe(finalize(() => this.modalLoading = false))
      .subscribe({
        next: (data) => this.modalMovies = data.results.filter((movie) => !!movie.poster_path),
        error: () => this.modalMovies = [],
      });
  }

  closeModal(): void {
    this.modalOpen = false;
  }

  posterUrl(movie: MovieSummary): string {
    return this.tmdb.posterUrl(movie.poster_path);
  }

  year(movie: MovieSummary): string {
    return movie.release_date ? movie.release_date.substring(0, 4) : 'N/A';
  }

  rating(movie: MovieSummary): string {
    return movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A';
  }

  private loadGenres(): void {
    this.tmdb.getGenres().subscribe({
      next: (data) => this.genres = data.genres,
      error: () => this.errorMessage = 'No se pudo conectar con la API.',
    });
  }

  private loadMovies(append = false): void {
    if (this.isLoading) {
      return;
    }

    if (!append) {
      this.currentPage = 1;
      this.movies = [];
    }

    this.isLoading = true;
    this.errorMessage = '';

    const filters = this.cleanFilters(this.filters);
    const request = filters.query
      ? this.tmdb.searchMovies(filters.query, this.currentPage, filters)
      : this.tmdb.getMovies(this.currentPage, filters);

    request.pipe(finalize(() => this.isLoading = false)).subscribe({
      next: (data) => {
        const visibleMovies = data.results.filter((movie) => !!movie.poster_path);
        this.movies = append ? [...this.movies, ...visibleMovies] : visibleMovies;
        this.totalPages = data.total_pages;
      },
      error: () => this.errorMessage = 'Error al consultar las películas.',
    });
  }

  private refreshFavorites(): void {
    this.favorites = this.storage.getFavorites();
  }

  private cleanFilters(filters: MovieFilters): MovieFilters {
    return {
      query: filters.query?.trim() || undefined,
      genreId: filters.genreId || undefined,
      year: filters.year || undefined,
      sortBy: filters.sortBy || 'release_date.desc',
    };
  }

  private toFavorite(movie: MovieSummary): MovieSummary {
    return {
      id: movie.id,
      title: movie.title,
      poster_path: movie.poster_path,
      release_date: movie.release_date,
      vote_average: movie.vote_average,
    };
  }
}
