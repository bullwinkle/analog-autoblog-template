import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="container">
      <div class="not-found-page">
        <h1>404 — Not Found</h1>
        <p>The page you're looking for doesn't exist.</p>
        <a routerLink="/" class="btn-primary">← Back to Home</a>
      </div>
    </div>
  `,
})
export default class NotFoundPage {}
