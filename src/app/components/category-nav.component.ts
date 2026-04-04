import { Component, EventEmitter, Output, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { BlogConfigService } from '../services/blog-config.service';

@Component({
  selector: 'app-category-nav',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <ul class="nav-list">
      <li>
        <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }" (click)="clicked.emit()">Home</a>
      </li>
      @for (cat of categories; track cat.id) {
        <li>
          <a [routerLink]="['/categories', cat.id]" routerLinkActive="active" (click)="clicked.emit()">
            {{ cat.label }}
          </a>
        </li>
      }
    </ul>
  `,
})
export class CategoryNavComponent {
  @Output() clicked = new EventEmitter<void>();
  private configService = inject(BlogConfigService);
  categories = this.configService.categories;
}
