import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { BlogConfigService } from '../services/blog-config.service';
import { ArticleCardComponent, type ArticleMeta } from '../components/article-card.component';
import { SeoHeadComponent } from '../components/seo-head.component';
import articlesData from '../../../data/articles.json';

@Component({
  selector: 'app-category',
  standalone: true,
  imports: [RouterLink, ArticleCardComponent, SeoHeadComponent],
  template: `
    @if (category) {
      <app-seo-head [seo]="{
        title: category.label + ' — ' + config.blog.name,
        description: category.description
      }" />

      <section class="category-hero">
        <div class="container">
          <nav class="breadcrumb" aria-label="Breadcrumb">
            <a routerLink="/">Home</a>
            <span aria-hidden="true"> / </span>
            <span>{{ category.label }}</span>
          </nav>
          <h1 class="category-title">{{ category.label }}</h1>
          <p class="category-description">{{ category.description }}</p>
          <span class="category-count">{{ articles.length }} article{{ articles.length !== 1 ? 's' : '' }}</span>
        </div>
      </section>

      <section class="articles-section">
        <div class="container">
          @if (articles.length > 0) {
            <div class="articles-grid">
              @for (article of articles; track article.slug) {
                <app-article-card [article]="article" />
              }
            </div>
          } @else {
            <div class="empty-state">
              <p>No articles in this category yet. The AI will generate one on the next scheduled run.</p>
            </div>
          }
        </div>
      </section>
    } @else {
      <div class="container">
        <div class="not-found">
          <h1>Category Not Found</h1>
          <a routerLink="/">← Back to Home</a>
        </div>
      </div>
    }
  `,
})
export default class CategoryPage {
  private configService = inject(BlogConfigService);
  private route = inject(ActivatedRoute);
  config = this.configService.config;

  get categoryId(): string {
    return this.route.snapshot.paramMap.get('category') || '';
  }

  get category() {
    return this.configService.getCategoryById(this.categoryId);
  }

  get articles(): ArticleMeta[] {
    return (articlesData as ArticleMeta[])
      .filter((a) => a.published && a.category === this.categoryId)
      .map((a) => ({
        ...a,
        categoryLabel: this.configService.getCategoryById(a.category)?.label,
      }))
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }
}
