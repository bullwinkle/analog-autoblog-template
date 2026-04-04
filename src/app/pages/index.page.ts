import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BlogConfigService } from '../services/blog-config.service';
import { ArticleCardComponent, type ArticleMeta } from '../components/article-card.component';
import { SeoHeadComponent } from '../components/seo-head.component';
import articlesData from '../../../data/articles.json';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, ArticleCardComponent, SeoHeadComponent],
  template: `
    <app-seo-head [seo]="seoData" />

    <!-- Hero -->
    <section class="hero">
      <div class="container">
        <div class="hero-content">
          <span class="hero-eyebrow">AI-Powered Blog</span>
          <h1 class="hero-title">{{ config.blog.name }}</h1>
          <p class="hero-tagline">{{ config.blog.tagline }}</p>
        </div>
      </div>
    </section>

    <!-- Category pills -->
    <section class="categories-strip">
      <div class="container">
        <div class="category-pills">
          <a routerLink="/" class="pill pill-all">All</a>
          @for (cat of config.categories; track cat.id) {
            <a [routerLink]="['/categories', cat.id]" class="pill">{{ cat.label }}</a>
          }
        </div>
      </div>
    </section>

    <!-- Latest articles -->
    <section class="articles-section">
      <div class="container">
        <h2 class="section-title">Latest Articles</h2>
        @if (articles.length > 0) {
          <div class="articles-grid">
            @for (article of articles; track article.slug) {
              <app-article-card [article]="article" />
            }
          </div>
        } @else {
          <div class="empty-state">
            <p>No articles yet. The AI pipeline will generate the first one on the next scheduled run.</p>
            <p class="empty-hint">You can also trigger generation manually via GitHub Actions → Generate Content → Run workflow.</p>
          </div>
        }
      </div>
    </section>
  `,
})
export default class IndexPage {
  private configService = inject(BlogConfigService);
  config = this.configService.config;

  articles: ArticleMeta[] = (articlesData as ArticleMeta[])
    .filter((a) => a.published)
    .map((a) => ({
      ...a,
      categoryLabel: this.configService.getCategoryById(a.category)?.label,
    }))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  seoData = {
    title: `${this.config.blog.name} — ${this.config.blog.tagline}`,
    description: this.config.blog.description,
    url: this.config.blog.url,
    type: 'website' as const,
  };
}
