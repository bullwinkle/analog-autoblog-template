import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';

export interface ArticleMeta {
  slug: string;
  title: string;
  description: string;
  category: string;
  categoryLabel?: string;
  tags: string[];
  date: string;
  tldr?: string;
  published: boolean;
}

function formatDate(dateStr: string): string {
  try {
    return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

@Component({
  selector: 'app-article-card',
  standalone: true,
  imports: [RouterLink],
  template: `
    <article class="article-card">
      <div class="card-category">
        <a [routerLink]="['/categories', article.category]" class="category-badge">
          {{ article.categoryLabel || article.category }}
        </a>
      </div>
      <h2 class="card-title">
        <a [routerLink]="['/articles', article.slug]">{{ article.title }}</a>
      </h2>
      @if (article.tldr) {
        <p class="card-tldr">{{ article.tldr }}</p>
      } @else {
        <p class="card-description">{{ article.description }}</p>
      }
      <div class="card-footer">
        <time [attr.datetime]="article.date" class="card-date">{{ formatDate(article.date) }}</time>
        <a [routerLink]="['/articles', article.slug]" class="card-read-more">Read more →</a>
      </div>
    </article>
  `,
})
export class ArticleCardComponent {
  @Input({ required: true }) article!: ArticleMeta;
  formatDate = formatDate;
}
