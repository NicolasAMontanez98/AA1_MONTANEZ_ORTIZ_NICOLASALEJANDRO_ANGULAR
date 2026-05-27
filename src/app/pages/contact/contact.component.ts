import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ThemeService } from '../../services/theme.service';
import { FooterComponent } from '../../shared/footer/footer.component';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [RouterLink, FooterComponent],
  templateUrl: './contact.component.html',
})
export class ContactComponent {
  private readonly theme = inject(ThemeService);

  readonly contact = {
    name: 'Nicolás Alejandro Montanez Ortiz',
    career: 'Ingenieria de Software',
    email: 'nmontanez@ucompensar.edu.co',
  };

  get themeLabel(): string {
    return this.theme.theme === 'dark' ? 'Claro' : 'Oscuro';
  }

  toggleTheme(): void {
    this.theme.toggleTheme();
  }
}
