import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BlogConfigService } from '../services/blog-config.service';
import { CategoryNavComponent } from './category-nav.component';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, CategoryNavComponent],
  template: `
    <header class="site-header">
      <div class="container">
        <div class="header-inner">
          <a routerLink="/" class="logo">
            @if (config.style.logo) {
              <img [src]="config.style.logo" [alt]="config.blog.name" class="logo-img" />
            } @else {
              <span class="logo-text">{{ config.blog.name }}</span>
            }
          </a>
          <nav class="header-nav" aria-label="Main navigation">
            <app-category-nav />
          </nav>
          <button class="mobile-menu-btn" (click)="toggleMenu()" [attr.aria-expanded]="menuOpen" aria-label="Toggle menu">
            <span></span><span></span><span></span>
          </button>
        </div>
        @if (menuOpen) {
          <nav class="mobile-nav" aria-label="Mobile navigation">
            <app-category-nav (clicked)="menuOpen = false" />
          </nav>
        }
      </div>
    </header>
  `,
})
export class HeaderComponent {
  private configService = inject(BlogConfigService);
  config = this.configService.config;
  menuOpen = false;

  toggleMenu() {
    this.menuOpen = !this.menuOpen;
  }
}
