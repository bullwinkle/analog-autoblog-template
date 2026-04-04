/**
 * generate-topic.ts — Agent 1: Topic Generator
 * Generates a unique article topic using GitHub Models
 */

import { randomUUID } from 'crypto';
import { loadConfig, loadTopics, saveTopics, type TopicRecord } from './config-loader.js';
import { callGithubModels, parseJsonResponse } from './github-models.js';
import { isDuplicate } from './dedupe-topics.js';

interface GeneratedTopic {
  title: string;
  slug: string;
  category: string;
  rationale: string;
  priority: number;
}

const MAX_ATTEMPTS = 3;

export async function generateTopic(): Promise<TopicRecord | null> {
  const config = loadConfig();
  const topics = loadTopics();
  const { model, topicPrompt } = config.generation;

  const existingTitles = topics.map((t) => t.title);
  const categoryList = config.categories
    .map((c) => `- ${c.id}: ${c.label} — ${c.description}`)
    .join('\n');

  const systemPrompt = `You are a content strategist for "${config.blog.name}" — ${config.blog.tagline}.

Voice: ${config.generation.voice}

Available categories:
${categoryList}

Existing topics to avoid duplicating:
${existingTitles.length > 0 ? existingTitles.map((t) => `- ${t}`).join('\n') : '(none yet)'}

You must return ONLY valid JSON with this exact structure:
{
  "title": "Article title",
  "slug": "article-url-slug",
  "category": "category-id",
  "rationale": "Why this topic is timely and interesting",
  "priority": 8
}`;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    console.log(`[topic] Attempt ${attempt}/${MAX_ATTEMPTS}...`);

    const response = await callGithubModels(
      [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: topicPrompt },
      ],
      { model, temperature: 0.85, maxTokens: 512 }
    );

    let parsed: GeneratedTopic;
    try {
      parsed = parseJsonResponse<GeneratedTopic>(response);
    } catch (err) {
      console.warn(`[topic] Failed to parse JSON on attempt ${attempt}:`, err);
      continue;
    }

    // Validate category
    const validCategory = config.categories.find((c) => c.id === parsed.category);
    if (!validCategory) {
      console.warn(`[topic] Invalid category "${parsed.category}", using first category`);
      parsed.category = config.categories[0]?.id ?? 'general';
    }

    // Sanitize slug
    parsed.slug = parsed.slug
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');

    if (isDuplicate(parsed.title)) {
      console.log(`[topic] Duplicate detected, retrying...`);
      continue;
    }

    const topic: TopicRecord = {
      id: randomUUID(),
      title: parsed.title,
      slug: parsed.slug,
      category: parsed.category,
      rationale: parsed.rationale,
      priority: Math.min(10, Math.max(1, Math.round(parsed.priority))),
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    const updatedTopics = [...topics, topic];
    saveTopics(updatedTopics);
    console.log(`[topic] Generated: "${topic.title}" (${topic.category})`);
    return topic;
  }

  console.error('[topic] Failed to generate unique topic after max attempts');
  return null;
}

// CLI usage
if (import.meta.url === `file://${process.argv[1]}`) {
  generateTopic()
    .then((topic) => {
      if (topic) {
        console.log('[topic] Result:', JSON.stringify(topic, null, 2));
        process.exit(0);
      } else {
        process.exit(1);
      }
    })
    .catch((err) => {
      console.error('[topic] Error:', err);
      process.exit(1);
    });
}
