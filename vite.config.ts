/// <reference types="vitest" />

import { defineConfig } from 'vite';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import analog from '@analogjs/platform';
import tsconfigPaths from 'vite-tsconfig-paths';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export default defineConfig(() => ({
  publicDir: 'public',
  plugins: [
    tsconfigPaths(),
    analog({
      prerender: {
        routes: async () => {
          const { readFileSync } = await import('fs');
          const { join: pjoin } = await import('path');
          try {
            const articles = JSON.parse(
              readFileSync(pjoin(__dirname, 'data/articles.json'), 'utf-8')
            ) as Array<{ slug: string; category: string; published: boolean }>;
            const config = JSON.parse(
              readFileSync(pjoin(__dirname, 'data/config.json'), 'utf-8')
            ) as { categories: Array<{ id: string }> };

            const articleRoutes = articles
              .filter((a) => a.published)
              .map((a) => `/articles/${a.slug}`);
            const categoryRoutes = config.categories.map(
              (c) => `/categories/${c.id}`
            );
            return ['/', ...articleRoutes, ...categoryRoutes];
          } catch {
            return ['/'];
          }
        },
      },
    }),
  ],
}));
