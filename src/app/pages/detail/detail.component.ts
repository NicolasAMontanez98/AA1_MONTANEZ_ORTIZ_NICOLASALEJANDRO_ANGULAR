import { CommonModule, Location } from '@angular/common';
import { Component, Input, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { forkJoin, finalize } from 'rxjs';
import {
  CastMember,
  MovieDetail,
  MovieImage,
  UserComment,
  UserReview,
} from '../../models/movie.models';
import { StorageService } from '../../services/storage.service';
import { ThemeService } from '../../services/theme.service';
import { TmdbService } from '../../services/tmdb.service';
import { FooterComponent } from '../../shared/footer/footer.component';

@Component({
  selector: 'app-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, FooterComponent],
  templateUrl: './detail.component.html',
})
export class DetailComponent implements OnInit {
  @Input() id = '';

  movie: MovieDetail | null = null;
  cast: CastMember[] = [];
  images: MovieImage[] = [];
  comments: UserComment[] = [];
  review: UserReview = { rating: '', text: '', date: '' };
  commentAuthor = '';
  commentText = '';
  isLoading = true;
  errorMessage = '';
  reviewSaved = false;

  private readonly tmdb = inject(TmdbService);
  private readonly storage = inject(StorageService);
  private readonly theme = inject(ThemeService);
  private readonly router = inject(Router);
  private readonly location = inject(Location);

  ngOnInit(): void {
    if (!this.id) {
      this.router.navigate(['/']);
      return;
    }

    forkJoin({
      movie: this.tmdb.getMovieDetail(this.id),
      credits: this.tmdb.getMovieCredits(this.id),
      images: this.tmdb.getMovieImages(this.id),
    })
      .pipe(finalize(() => this.isLoading = false))
      .subscribe({
        next: ({ movie, credits, images }) => {
          this.movie = movie;
          this.cast = credits.cast.slice(0, 8);
          this.images = images.backdrops.slice(0, 6);
          this.review = this.storage.getReview(this.id) || { rating: '', text: '', date: '' };
          this.comments = this.storage.getComments(this.id);
          document.title = `${movie.title} - MovieActivity`;
        },
        error: () => this.errorMessage = 'Error al cargar la película.',
      });
  }

  get themeLabel(): string {
    return this.theme.theme === 'dark' ? 'Claro' : 'Oscuro';
  }

  toggleTheme(): void {
    this.theme.toggleTheme();
  }

  goBack(): void {
    this.location.back();
  }

  isFavorite(): boolean {
    return this.movie ? this.storage.isFavorite(this.movie.id) : false;
  }

  toggleFavorite(): void {
    if (!this.movie) {
      return;
    }

    if (this.storage.isFavorite(this.movie.id)) {
      this.storage.removeFavorite(this.movie.id);
    } else {
      this.storage.addFavorite(this.movie);
    }
  }

  saveReview(): void {
    this.storage.saveReview(this.id, {
      ...this.review,
      text: this.review.text.trim(),
      date: new Date().toISOString(),
    });
    this.reviewSaved = true;
    setTimeout(() => this.reviewSaved = false, 3000);
  }

  addComment(): void {
    const author = this.commentAuthor.trim();
    const text = this.commentText.trim();

    if (!author || !text) {
      return;
    }

    this.comments = this.storage.addComment(this.id, { author, text });
    this.commentAuthor = '';
    this.commentText = '';
  }

  deleteComment(commentId: number): void {
    this.comments = this.storage.deleteComment(this.id, commentId);
  }

  posterUrl(path?: string | null): string {
    return this.tmdb.posterUrl(path);
  }

  backdropUrl(path: string): string {
    return this.tmdb.backdropUrl(path);
  }

  year(): string {
    return this.movie?.release_date ? this.movie.release_date.substring(0, 4) : 'N/A';
  }

  rating(): string {
    return this.movie?.vote_average ? this.movie.vote_average.toFixed(1) : 'N/A';
  }
}
