import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/index.page').then((m) => m.default),
  },
  {
    path: 'articles/:slug',
    loadComponent: () =>
      import('./pages/article.page').then((m) => m.default),
  },
  {
    path: 'categories/:category',
    loadComponent: () =>
      import('./pages/category.page').then((m) => m.default),
  },
  {
    path: '**',
    loadComponent: () =>
      import('./pages/not-found.page').then((m) => m.default),
  },
];
