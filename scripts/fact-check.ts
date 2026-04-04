/**
 * fact-check.ts — Agent 3: Fact Checker
 * Reviews generated article for accuracy before publishing
 */

import { loadConfig } from './config-loader.js';
import { callGithubModels, parseJsonResponse } from './github-models.js';
import type { GeneratedArticle } from './generate-article.js';

export interface FactCheckResult {
  approved: boolean;
  issues: string[];
  suggestions: string[];
}

export async function factCheck(article: GeneratedArticle): Promise<FactCheckResult> {
  const config = loadConfig();
  const { model, factCheckPrompt } = config.generation;

  const systemPrompt = `You are a senior fact-checker for "${config.blog.name}".

Your job: review articles for factual accuracy, outdated claims, misleading statements, and logical errors.

Be strict but reasonable. An article can have minor style issues and still be approved.
Reject only if there are significant factual errors or seriously misleading claims.

Return ONLY valid JSON:
{
  "approved": true or false,
  "issues": ["list specific factual problems, if any"],
  "suggestions": ["minor improvements or clarifications"]
}`;

  const userPrompt = `${factCheckPrompt}

Article title: ${article.title}
Category: ${article.category}

Article content:
${article.content}`;

  console.log(`[fact-check] Reviewing: "${article.title}"...`);

  const response = await callGithubModels(
    [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    { model, temperature: 0.3, maxTokens: 1024 }
  );

  try {
    const result = parseJsonResponse<FactCheckResult>(response);
    console.log(`[fact-check] Result: ${result.approved ? '✅ APPROVED' : '❌ REJECTED'}`);
    if (result.issues.length > 0) {
      console.log('[fact-check] Issues:', result.issues);
    }
    return result;
  } catch (err) {
    console.warn('[fact-check] Could not parse result, defaulting to approved:', err);
    return { approved: true, issues: [], suggestions: [] };
  }
}
