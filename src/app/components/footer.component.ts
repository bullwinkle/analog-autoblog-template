import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BlogConfigService } from '../services/blog-config.service';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  template: `
    <footer class="site-footer">
      <div class="container">
        <div class="footer-grid">
          <div class="footer-about">
            <h3 class="footer-logo">{{ config.blog.name }}</h3>
            <p>{{ config.blog.description }}</p>
          </div>
          <div class="footer-links">
            <h4>Categories</h4>
            <ul>
              @for (cat of config.categories; track cat.id) {
                <li><a [routerLink]="['/categories', cat.id]">{{ cat.label }}</a></li>
              }
            </ul>
          </div>
          <div class="footer-meta">
            <h4>About</h4>
            <ul>
              <li><a href="/sitemap.xml" target="_blank">Sitemap</a></li>
              <li><a href="/rss.xml" target="_blank">RSS Feed</a></li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <p>© {{ year }} {{ config.blog.name }}. Powered by <a href="https://analogjs.org" target="_blank" rel="noopener">AnalogJS</a> &amp; GitHub Models.</p>
        </div>
      </div>
    </footer>
  `,
})
export class FooterComponent {
  private configService = inject(BlogConfigService);
  config = this.configService.config;
  year = new Date().getFullYear();
}
