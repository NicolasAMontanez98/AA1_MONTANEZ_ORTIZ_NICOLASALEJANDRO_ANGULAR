import { Injectable } from '@angular/core';

type Theme = 'light' | 'dark';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly themeKey = 'movieactivity-theme';
  private currentTheme: Theme = 'light';

  applySavedTheme(): void {
    const savedTheme = localStorage.getItem(this.themeKey) === 'dark' ? 'dark' : 'light';
    this.applyTheme(savedTheme);
  }

  toggleTheme(): Theme {
    const nextTheme = this.currentTheme === 'dark' ? 'light' : 'dark';
    localStorage.setItem(this.themeKey, nextTheme);
    this.applyTheme(nextTheme);
    return nextTheme;
  }

  get theme(): Theme {
    return this.currentTheme;
  }

  private applyTheme(theme: Theme): void {
    this.currentTheme = theme;
    document.body.setAttribute('data-theme', theme);
  }
}
