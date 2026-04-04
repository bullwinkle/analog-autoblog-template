/**
 * Blog config loader for scripts
 */

import { readFileSync } from 'fs';
import { join } from 'path';

export interface BlogCategory {
  id: string;
  label: string;
  description: string;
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
  style: {
    primaryColor: string;
    accentColor: string;
    headingFont: string;
    bodyFont: string;
    logo: string | null;
  };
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

export interface TopicRecord {
  id: string;
  title: string;
  slug: string;
  category: string;
  rationale: string;
  priority: number;
  status: 'pending' | 'published' | 'failed' | 'rejected';
  createdAt: string;
  publishedAt?: string;
  failReason?: string;
}

export interface ArticleRecord {
  slug: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  date: string;
  tldr?: string;
  published: boolean;
}

const ROOT = join(process.cwd());

export function loadConfig(): BlogConfig {
  const raw = readFileSync(join(ROOT, 'data/config.json'), 'utf-8');
  return JSON.parse(raw) as BlogConfig;
}

export function loadTopics(): TopicRecord[] {
  try {
    const raw = readFileSync(join(ROOT, 'data/topics.json'), 'utf-8');
    return JSON.parse(raw) as TopicRecord[];
  } catch {
    return [];
  }
}

export function saveTopics(topics: TopicRecord[]): void {
  writeFileSync(join(ROOT, 'data/topics.json'), JSON.stringify(topics, null, 2) + '\n');
}

export function loadArticles(): ArticleRecord[] {
  try {
    const raw = readFileSync(join(ROOT, 'data/articles.json'), 'utf-8');
    return JSON.parse(raw) as ArticleRecord[];
  } catch {
    return [];
  }
}

export function saveArticles(articles: ArticleRecord[]): void {
  writeFileSync(join(ROOT, 'data/articles.json'), JSON.stringify(articles, null, 2) + '\n');
}
