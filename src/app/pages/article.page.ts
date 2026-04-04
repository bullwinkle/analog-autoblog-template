import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MarkdownComponent, injectContent } from '@analogjs/content';
import { AsyncPipe } from '@angular/common';
import { BlogConfigService } from '../services/blog-config.service';
import { SeoHeadComponent } from '../components/seo-head.component';
import { ShareButtonsComponent } from '../components/share-buttons.component';
import articlesData from '../../../data/articles.json';

export interface ArticleAttributes {
  title: string;
  description: string;
  date: string;
  category: string;
  tags: string[];
  tldr?: string;
  slug: string;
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
  selector: 'app-article',
  standalone: true,
  imports: [AsyncPipe, RouterLink, MarkdownComponent, SeoHeadComponent, ShareButtonsComponent],
  template: `
    @if (article$ | async; as article) {
      <app-seo-head [seo]="{
        title: article.attributes.title + ' — ' + config.blog.name,
        description: article.attributes.description,
        type: 'article',
        date: article.attributes.date,
        author: config.blog.author
      }" />

      <article class="article-page">
        <div class="container container-narrow">

          <nav class="breadcrumb" aria-label="Breadcrumb">
            <a routerLink="/">Home</a>
            <span aria-hidden="true"> / </span>
            <a [routerLink]="['/categories', article.attributes.category]">
              {{ getCategoryLabel(article.attributes.category) }}
            </a>
          </nav>

          <header class="article-header">
            <div class="article-meta-top">
              <a [routerLink]="['/categories', article.attributes.category]" class="category-badge">
                {{ getCategoryLabel(article.attributes.category) }}
              </a>
              <time [attr.datetime]="article.attributes.date" class="article-date">
                {{ formatDate(article.attributes.date) }}
              </time>
            </div>
            <h1 class="article-title">{{ article.attributes.title }}</h1>
            @if (article.attributes.tldr) {
              <div class="article-tldr">
                <strong>TL;DR:</strong> {{ article.attributes.tldr }}
              </div>
            }
          </header>

          <div class="article-body prose">
            <analog-markdown [content]="article.content" />
          </div>

          @if (article.attributes.tags?.length) {
            <div class="article-tags">
              @for (tag of article.attributes.tags; track tag) {
                <span class="tag">#{{ tag }}</span>
              }
            </div>
          }

          <app-share-buttons
            [url]="getArticleUrl(article.attributes.slug)"
            [title]="article.attributes.title"
          />

        </div>
      </article>
    } @else {
      <div class="container">
        <div class="loading-state">Loading article...</div>
      </div>
    }
  `,
})
export default class ArticlePage {
  private configService = inject(BlogConfigService);
  config = this.configService.config;
  formatDate = formatDate;

  article$ = injectContent<ArticleAttributes>({ param: 'slug' });

  getArticleUrl(slug: string): string {
    return `${this.config.blog.url}/articles/${slug}`;
  }

  getCategoryLabel(categoryId: string): string {
    return this.configService.getCategoryById(categoryId)?.label || categoryId;
  }
}
