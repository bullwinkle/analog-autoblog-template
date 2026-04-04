import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-share-buttons',
  standalone: true,
  template: `
    <div class="share-buttons">
      <span class="share-label">Share:</span>
      <a [href]="twitterUrl" target="_blank" rel="noopener" class="share-btn share-twitter" aria-label="Share on Twitter">
        𝕏 Twitter
      </a>
      <a [href]="linkedinUrl" target="_blank" rel="noopener" class="share-btn share-linkedin" aria-label="Share on LinkedIn">
        LinkedIn
      </a>
      <button (click)="copyLink()" class="share-btn share-copy" [class.copied]="copied" aria-label="Copy link">
        {{ copied ? 'Copied!' : 'Copy Link' }}
      </button>
    </div>
  `,
})
export class ShareButtonsComponent {
  @Input() url = '';
  @Input() title = '';
  copied = false;

  get twitterUrl(): string {
    return `https://twitter.com/intent/tweet?text=${encodeURIComponent(this.title)}&url=${encodeURIComponent(this.url)}`;
  }

  get linkedinUrl(): string {
    return `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(this.url)}`;
  }

  copyLink(): void {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(this.url).then(() => {
        this.copied = true;
        setTimeout(() => (this.copied = false), 2000);
      });
    }
  }
}
