/**
 * generate-article.ts — Agent 2: Article Writer
 * Generates a full markdown article for a given topic
 */

import { loadConfig, type TopicRecord } from './config-loader.js';
import { callGithubModels } from './github-models.js';

export interface GeneratedArticle {
  slug: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  date: string;
  tldr: string;
  content: string;
}

export async function generateArticle(topic: TopicRecord): Promise<GeneratedArticle> {
  const config = loadConfig();
  const { model, writerPrompt, voice, articleStructure } = config.generation;
  const categoryDef = config.categories.find((c) => c.id === topic.category);

  const today = new Date().toISOString().split('T')[0];

  const systemPrompt = `You are a senior editor at "${config.blog.name}" — a publication with the following voice:
"${voice}"

You write long-form, authoritative articles for ${categoryDef?.label ?? topic.category} topics.
Your audience: technically literate professionals who value depth over fluff.

Article structure to follow: ${articleStructure.join(' → ')}

Rules:
- Start with a compelling hook (no "Introduction" heading)  
- Include a TL;DR section early
- Use ## and ### headings (no # top-level heading — title is already shown)
- Write in markdown
- Be specific with examples and evidence
- Minimum 800 words
- Include a practical takeaways section
- End with a strong conclusion

Return ONLY the markdown article content (no frontmatter).`;

  const userPrompt = `${writerPrompt}

Topic: ${topic.title}
Category: ${categoryDef?.label ?? topic.category} — ${categoryDef?.description ?? ''}
Rationale: ${topic.rationale}
Date: ${today}

Write the full article now.`;

  console.log(`[writer] Writing article: "${topic.title}"...`);

  const content = await callGithubModels(
    [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    { model, temperature: 0.72, maxTokens: 3000 }
  );

  // Generate description and tags with a quick follow-up
  const metaPrompt = `Based on this article about "${topic.title}", return ONLY JSON:
{
  "description": "SEO meta description (120-155 chars)",
  "tldr": "One sentence summary",
  "tags": ["tag1", "tag2", "tag3", "tag4"]
}`;

  const metaResponse = await callGithubModels(
    [
      { role: 'user', content: `Article content:\n${content.slice(0, 1000)}\n\n${metaPrompt}` },
    ],
    { model, temperature: 0.5, maxTokens: 256 }
  );

  let meta = { description: topic.rationale, tldr: topic.rationale, tags: [topic.category] };
  try {
    const parsed = JSON.parse(
      metaResponse.replace(/^```(?:json)?\s*/m, '').replace(/\s*```\s*$/m, '').trim()
    ) as typeof meta;
    meta = parsed;
  } catch {
    console.warn('[writer] Could not parse meta JSON, using defaults');
  }

  return {
    slug: topic.slug,
    title: topic.title,
    description: meta.description,
    category: topic.category,
    tags: meta.tags.map((t) => t.toLowerCase().replace(/[^a-z0-9-]/g, '-')),
    date: today,
    tldr: meta.tldr,
    content,
  };
}

// CLI usage
if (import.meta.url === `file://${process.argv[1]}`) {
  const topicJson = process.argv[2];
  if (!topicJson) {
    console.error('Usage: npx tsx scripts/generate-article.ts \'{"title":"...","slug":"...","category":"...","rationale":"...","priority":8,"id":"","status":"pending","createdAt":""}\'');
    process.exit(1);
  }
  const topic = JSON.parse(topicJson) as TopicRecord;
  generateArticle(topic)
    .then((article) => {
      console.log('[writer] Result:', JSON.stringify({ ...article, content: article.content.slice(0, 200) + '...' }, null, 2));
      process.exit(0);
    })
    .catch((err) => {
      console.error('[writer] Error:', err);
      process.exit(1);
    });
}
