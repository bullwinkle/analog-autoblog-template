/**
 * save-article.ts — Saves approved article to disk
 * - Writes markdown file to src/content/articles/{category}/{slug}.md
 * - Updates data/articles.json
 * - Updates data/topics.json to mark topic as published
 */

import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { join } from 'path';
import {
  loadTopics,
  saveTopics,
  loadArticles,
  saveArticles,
  type TopicRecord,
  type ArticleRecord,
} from './config-loader.js';
import type { GeneratedArticle } from './generate-article.js';

export function saveArticle(article: GeneratedArticle, topicId?: string): void {
  // Create directory if needed
  const articleDir = join(process.cwd(), 'src/content/articles', article.category);
  if (!existsSync(articleDir)) {
    mkdirSync(articleDir, { recursive: true });
  }

  // Build frontmatter
  const frontmatter = [
    '---',
    `title: "${article.title.replace(/"/g, '\\"')}"`,
    `description: "${article.description.replace(/"/g, '\\"')}"`,
    `date: "${article.date}"`,
    `category: "${article.category}"`,
    `tags: [${article.tags.map((t) => `"${t}"`).join(', ')}]`,
    `tldr: "${article.tldr.replace(/"/g, '\\"')}"`,
    `slug: "${article.slug}"`,
    `published: true`,
    '---',
    '',
  ].join('\n');

  const filePath = join(articleDir, `${article.slug}.md`);
  writeFileSync(filePath, frontmatter + article.content + '\n');
  console.log(`[save] Written: ${filePath}`);

  // Update articles.json
  const articles = loadArticles();
  const existingIndex = articles.findIndex((a) => a.slug === article.slug);
  const record: ArticleRecord = {
    slug: article.slug,
    title: article.title,
    description: article.description,
    category: article.category,
    tags: article.tags,
    date: article.date,
    tldr: article.tldr,
    published: true,
  };

  if (existingIndex >= 0) {
    articles[existingIndex] = record;
  } else {
    articles.push(record);
  }
  saveArticles(articles);
  console.log(`[save] Updated data/articles.json`);

  // Mark topic as published
  if (topicId) {
    const topics = loadTopics();
    const topicIndex = topics.findIndex((t) => t.id === topicId);
    if (topicIndex >= 0) {
      (topics[topicIndex] as TopicRecord).status = 'published';
      (topics[topicIndex] as TopicRecord).publishedAt = new Date().toISOString();
      saveTopics(topics);
      console.log(`[save] Marked topic ${topicId} as published`);
    }
  }
}
