/**
 * pipeline.ts — Main orchestrator
 * Runs the full content generation pipeline:
 * Topic → Article → Fact Check → Save
 *
 * Usage: npx tsx scripts/pipeline.ts [--count N]
 */

import { loadConfig, loadTopics, saveTopics } from './config-loader.js';
import { generateTopic } from './generate-topic.js';
import { generateArticle } from './generate-article.js';
import { factCheck } from './fact-check.js';
import { saveArticle } from './save-article.js';

function parseArgs(): { count: number } {
  const args = process.argv.slice(2);
  const countIdx = args.indexOf('--count');
  const count = countIdx >= 0 ? parseInt(args[countIdx + 1] ?? '1', 10) : 1;
  return { count: isNaN(count) ? 1 : count };
}

async function runPipeline(): Promise<void> {
  const { count } = parseArgs();
  const config = loadConfig();
  let successCount = 0;
  let failCount = 0;

  console.log(`\n🚀 Auto Blog Pipeline — "${config.blog.name}"`);
  console.log(`   Generating ${count} article(s)\n`);

  for (let i = 0; i < count; i++) {
    console.log(`\n--- Run ${i + 1}/${count} ---`);

    try {
      // Step 1: Generate topic
      const topic = await generateTopic();
      if (!topic) {
        console.error('[pipeline] Could not generate unique topic. Skipping.');
        failCount++;
        continue;
      }

      // Step 2: Generate article
      const article = await generateArticle(topic);

      // Step 3: Fact check
      const factResult = await factCheck(article);

      if (!factResult.approved) {
        console.warn('[pipeline] Article rejected by fact-checker:', factResult.issues);
        // Mark topic as failed
        const topics = loadTopics();
        const topicIdx = topics.findIndex((t) => t.id === topic.id);
        if (topicIdx >= 0) {
          topics[topicIdx].status = 'failed';
          topics[topicIdx].failReason = factResult.issues.join('; ');
          saveTopics(topics);
        }
        failCount++;
        continue;
      }

      // Step 4: Save article
      saveArticle(article, topic.id);
      successCount++;
      console.log(`\n✅ Published: "${article.title}"`);

    } catch (err) {
      console.error(`[pipeline] Run ${i + 1} failed:`, err);
      failCount++;
    }
  }

  console.log(`\n📊 Pipeline complete: ${successCount} published, ${failCount} failed`);

  if (successCount === 0 && failCount > 0) {
    process.exit(1);
  }
}

runPipeline().catch((err) => {
  console.error('[pipeline] Fatal error:', err);
  process.exit(1);
});
