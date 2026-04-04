/**
 * dedupe-topics.ts
 * Checks if a topic title is too similar to existing topics/articles
 */

import { loadTopics, loadArticles } from './config-loader.js';

const SIMILARITY_THRESHOLD = 0.7;

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .split(/\s+/)
    .filter(Boolean);
}

function jaccardSimilarity(a: string, b: string): number {
  const setA = new Set(tokenize(a));
  const setB = new Set(tokenize(b));
  const intersection = new Set([...setA].filter((x) => setB.has(x)));
  const union = new Set([...setA, ...setB]);
  if (union.size === 0) return 0;
  return intersection.size / union.size;
}

export function isDuplicate(newTitle: string): boolean {
  const topics = loadTopics();
  const articles = loadArticles();

  const existingTitles = [
    ...topics.map((t) => t.title),
    ...articles.map((a) => a.title),
  ];

  for (const existing of existingTitles) {
    const similarity = jaccardSimilarity(newTitle, existing);
    if (similarity >= SIMILARITY_THRESHOLD) {
      console.log(`[dedupe] "${newTitle}" is similar to "${existing}" (${(similarity * 100).toFixed(0)}%)`);
      return true;
    }
  }

  return false;
}

// CLI usage: npx tsx scripts/dedupe-topics.ts "Topic Title"
if (import.meta.url === `file://${process.argv[1]}`) {
  const title = process.argv[2];
  if (!title) {
    console.error('Usage: npx tsx scripts/dedupe-topics.ts "Title to check"');
    process.exit(1);
  }
  const result = isDuplicate(title);
  console.log(result ? 'DUPLICATE' : 'UNIQUE');
  process.exit(result ? 1 : 0);
}
