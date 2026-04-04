import { Injectable } from '@angular/core';
import blogConfig from '../../../data/config.json';

export interface BlogCategory {
  id: string;
  label: string;
  description: string;
}

export interface BlogStyle {
  primaryColor: string;
  accentColor: string;
  headingFont: string;
  bodyFont: string;
  logo: string | null;
}

export interface BlogConfig {
  blog: {
    name: string;
    tagline: string;
    description: string;
    url: string;
    language: string;
    author: string;
  };
  categories: BlogCategory[];
  style: BlogStyle;
  generation: {
    model: string;
    schedule: string;
    articlesPerRun: number;
    topicPrompt: string;
    writerPrompt: string;
    factCheckPrompt: string;
    voice: string;
    articleStructure: string[];
  };
  seo: {
    generateSitemap: boolean;
    generateRSS: boolean;
    ogImage: boolean;
  };
}

@Injectable({ providedIn: 'root' })
export class BlogConfigService {
  readonly config: BlogConfig = blogConfig as BlogConfig;

  get blog() {
    return this.config.blog;
  }

  get categories() {
    return this.config.categories;
  }

  get style() {
    return this.config.style;
  }

  getCategoryById(id: string): BlogCategory | undefined {
    return this.config.categories.find((c) => c.id === id);
  }
}
