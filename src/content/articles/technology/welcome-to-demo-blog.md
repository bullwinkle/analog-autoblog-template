---
title: "Welcome to Your Auto Blog Template"
description: "A quick introduction to the AnalogJS Auto Blog Template and how to get started."
date: "2025-01-01"
category: "technology"
tags: ["getting-started", "template", "autoblog"]
tldr: "Clone this template, edit data/config.json, enable GitHub Actions, and your AI-powered blog is live."
slug: "welcome-to-demo-blog"
published: true
---

## Welcome to Your Auto Blog

You've just deployed an AI-powered blog that writes itself. Here's what just happened: you cloned a template, GitHub Actions ran, and content appeared automatically. No database. No server. No API keys beyond your free GitHub token.

**TL;DR:** Edit `data/config.json`, enable GitHub Actions, push. Done.

---

## How It Works

This blog runs on three things:

1. **AnalogJS** — An Angular-based static site generator that turns markdown into fast, SEO-ready pages
2. **GitHub Models API** — Free AI inference (GPT-4.1-mini) baked into every GitHub account
3. **GitHub Actions** — Scheduled jobs that generate, fact-check, and publish content automatically

Every day at 8 AM UTC (configurable), a pipeline runs:

```
Generate Topic → Write Article → Fact Check → Commit → Deploy
```

No human required.

---

## Getting Started in 5 Minutes

### 1. Edit Your Config

Open `data/config.json` and update:

```json
{
  "blog": {
    "name": "My Niche Blog",
    "tagline": "Your tagline here",
    "url": "https://yourusername.github.io/your-repo"
  },
  "categories": [
    { "id": "topic1", "label": "Your Topic", "description": "..." }
  ]
}
```

### 2. Enable GitHub Actions

Go to your repo → Settings → Actions → Allow all actions.

### 3. Enable GitHub Pages

Settings → Pages → Source: GitHub Actions.

### 4. Push & Watch

```bash
git push
```

The deploy workflow runs automatically. Your blog is live in ~2 minutes.

---

## Writing Your Own Articles

Want to add articles manually? Create a markdown file:

```
src/content/articles/{category}/{slug}.md
```

With frontmatter:

```yaml
---
title: "Your Article Title"
description: "SEO description"
date: "2025-06-01"
category: "technology"
tags: ["tag1", "tag2"]
tldr: "One-sentence summary"
slug: "your-article-slug"
published: true
---
```

Then add it to `data/articles.json`.

---

## The AI Pipeline

Three agents collaborate on every article:

**Agent 1 — Topic Generator**
Looks at existing articles to avoid duplicates, then asks the AI for a fresh, relevant topic based on your category definitions and topic prompt.

**Agent 2 — Writer**
Takes the approved topic and writes a full article using your configured voice and structure. The article includes proper SEO frontmatter.

**Agent 3 — Fact Checker**
Reviews the article for accuracy before it's published. If it fails, the topic is marked as failed and the pipeline skips to the next run.

---

## Cost: $0

- GitHub Actions: free for public repos
- GitHub Pages: free
- GitHub Models API: free (300K tokens/day)
- AnalogJS: open source

The only cost is your time to configure it.

---

*This article was included in the template as a starting point. The next one will be AI-generated.*
