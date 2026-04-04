# AnalogJS Auto Blog Template

> A zero-cost, AI-powered blog template that writes itself. Clone, configure, and publish — automatically.

[![Deploy to GitHub Pages](https://github.com/bullwinkle/analog-autoblog-template/actions/workflows/deploy.yml/badge.svg)](https://github.com/bullwinkle/analog-autoblog-template/actions/workflows/deploy.yml)

## What This Does

This template creates a fully automated blog that:

- **Generates articles automatically** using GitHub Models AI (free with your GitHub account)
- **Deploys to GitHub Pages** on every push — zero hosting cost
- **Stores everything in JSON files** — no database, no server, no external dependencies
- **Runs a multi-agent pipeline**: topic generator → writer → fact-checker
- **Looks great out of the box** — clean editorial magazine design, mobile-first

**Total cost: $0.** GitHub free tier covers everything.

---

## Quick Start

### 1. Use This Template

Click **"Use this template"** on GitHub → Create a new repository.

Or clone manually:

```bash
git clone https://github.com/bullwinkle/analog-autoblog-template.git my-blog
cd my-blog
git remote set-url origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
```

### 2. Configure Your Blog

Edit **`data/config.json`** — this is the only file you need to touch:

```json
{
  "blog": {
    "name": "My Tech Blog",
    "tagline": "Sharp takes on software and AI",
    "description": "Weekly deep-dives into the tools and ideas shaping modern development.",
    "url": "https://yourusername.github.io/your-repo",
    "language": "en",
    "author": "Your Name"
  },
  "categories": [
    {
      "id": "software",
      "label": "Software",
      "description": "Architecture, tools, and engineering practices."
    }
  ]
}
```

See the full [Config Reference](#config-reference) below.

### 3. Enable GitHub Actions

Go to your repo → **Settings → Actions → General** → Allow all actions.

### 4. Enable GitHub Pages

Go to **Settings → Pages** → Source: **GitHub Actions**.

### 5. Push

```bash
git push origin main
```

The deploy workflow runs automatically. Your blog is live in ~2 minutes.

### 6. Generate Your First Article

Go to **Actions → Generate Content → Run workflow** to trigger the first AI generation.

Or wait for the daily schedule (8 AM UTC by default).

---

## Config Reference

### `data/config.json`

#### `blog`

| Field | Description | Example |
|-------|-------------|---------|
| `name` | Blog name, shown in header and title | `"My Dev Blog"` |
| `tagline` | Short descriptor shown in hero | `"Code, tools, and ideas"` |
| `description` | SEO meta description | `"Weekly articles about..."` |
| `url` | Full URL of your deployed blog | `"https://user.github.io/repo"` |
| `language` | ISO language code | `"en"` |
| `author` | Author name for SEO/feeds | `"Jane Smith"` |

#### `categories`

Array of category objects. Each becomes a URL route (`/categories/{id}`).

```json
{
  "id": "devtools",
  "label": "Dev Tools",
  "description": "IDEs, CLIs, and utilities that make you faster."
}
```

#### `style`

| Field | Description | Example |
|-------|-------------|---------|
| `primaryColor` | Header/footer background | `"#1a1a2e"` |
| `accentColor` | Links, badges, highlights | `"#f0a500"` |
| `headingFont` | Google Font for headings | `"Oswald"` |
| `bodyFont` | Google Font for body text | `"Inter"` |
| `logo` | URL to logo image (or `null`) | `null` |

#### `generation`

| Field | Description |
|-------|-------------|
| `model` | GitHub Models model ID (default: `openai/gpt-4.1-mini`) |
| `schedule` | Cron schedule for auto-generation (default: daily 8 AM UTC) |
| `articlesPerRun` | Articles to generate per scheduled run |
| `topicPrompt` | Prompt for topic generation agent |
| `writerPrompt` | Prompt for article writer agent |
| `factCheckPrompt` | Prompt for fact-checker agent |
| `voice` | Editorial voice/style description |
| `articleStructure` | Array of section names for article structure |

---

## How the Pipeline Works

Every scheduled run executes `scripts/pipeline.ts`:

```
1. Load config from data/config.json
         ↓
2. Agent 1: generate-topic.ts
   - Reads existing topics to avoid duplicates
   - Calls GitHub Models API with your topicPrompt
   - Fuzzy-checks for duplicates (Jaccard similarity > 0.7)
         ↓
3. Agent 2: generate-article.ts
   - Writes full article using your writerPrompt + voice
   - Generates SEO metadata (description, tags, TL;DR)
         ↓
4. Agent 3: fact-check.ts
   - Reviews article for factual accuracy
   - Approves or rejects with reasons
         ↓
5. If approved: save-article.ts
   - Writes markdown to src/content/articles/{category}/{slug}.md
   - Updates data/articles.json
   - Marks topic as published in data/topics.json
         ↓
6. git commit + push (handled by workflow)
         ↓
7. deploy.yml triggers on push → GitHub Pages update
```

If the fact-checker rejects an article, it's logged and the run ends — a fresh topic will be tried next time.

---

## Adding Articles Manually

1. Create a markdown file:

```
src/content/articles/{category-id}/{slug}.md
```

2. Add frontmatter:

```yaml
---
title: "Your Article Title"
description: "SEO meta description (120-155 chars)"
date: "2025-06-01"
category: "software"
tags: ["tag1", "tag2"]
tldr: "One sentence that captures the whole article."
slug: "your-article-slug"
published: true
---

Your article content here...
```

3. Add an entry to `data/articles.json`:

```json
{
  "slug": "your-article-slug",
  "title": "Your Article Title",
  "description": "SEO meta description",
  "category": "software",
  "tags": ["tag1", "tag2"],
  "date": "2025-06-01",
  "tldr": "One sentence summary.",
  "published": true
}
```

4. Push. The deploy workflow builds and publishes automatically.

---

## Hosting Options

### GitHub Pages (Recommended)
- **Cost:** Free
- **Setup:** See Quick Start above
- **Custom domain:** Settings → Pages → Custom domain

### Cloudflare Pages
1. Connect your repo in Cloudflare Pages dashboard
2. Build command: `npm run build`
3. Output directory: `dist/analog/public`

### Vercel
1. Import repo in Vercel
2. Framework: Other
3. Build command: `npm run build`
4. Output directory: `dist/analog/public`

---

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

### Test the Pipeline Locally

```bash
export GITHUB_TOKEN=your_personal_access_token
npm run generate
```

Or generate just a topic:

```bash
npx tsx scripts/generate-topic.ts
```

---

## Customization

### Changing the AI Model

In `data/config.json`:

```json
"generation": {
  "model": "openai/gpt-4o"
}
```

Available GitHub Models: [github.com/marketplace/models](https://github.com/marketplace/models)

### Changing the Generation Schedule

In `.github/workflows/generate.yml` (or in `data/config.json` for reference):

```yaml
schedule:
  - cron: '0 9 * * 1'  # Every Monday at 9 AM UTC
```

### Changing Fonts

In `data/config.json`:

```json
"style": {
  "headingFont": "Playfair Display",
  "bodyFont": "Source Sans Pro"
}
```

Any [Google Font](https://fonts.google.com/) works.

---

## File Structure

```
analog-autoblog-template/
├── data/
│   ├── config.json       ← Edit this to configure your blog
│   ├── topics.json       ← Auto-managed topic queue
│   └── articles.json     ← Auto-managed article index
├── src/
│   ├── app/              ← Angular/AnalogJS app
│   │   ├── pages/        ← Route components
│   │   ├── components/   ← Shared UI components
│   │   └── services/     ← Blog config service
│   ├── content/articles/ ← Markdown articles by category
│   └── styles/global.css ← All styles (themed from config)
├── scripts/              ← AI pipeline scripts (TypeScript)
└── .github/workflows/    ← GitHub Actions
```

---

## Cost Breakdown

| Service | Cost |
|---------|------|
| GitHub Actions (public repo) | Free |
| GitHub Pages | Free |
| GitHub Models API (`gpt-4.1-mini`) | Free (300K tokens/day) |
| **Total** | **$0/month** |

---

## Stack

- **[AnalogJS](https://analogjs.org/)** — Angular meta-framework with SSG
- **[Angular 21](https://angular.dev/)** — Component framework
- **[GitHub Models](https://github.com/marketplace/models)** — Free AI inference
- **[GitHub Actions](https://github.com/features/actions)** — Automation
- **[GitHub Pages](https://pages.github.com/)** — Static hosting

---

## License

MIT — use this for anything.
