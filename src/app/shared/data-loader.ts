import { Component, input } from '@angular/core';
import { MatProgressBarModule } from '@angular/material/progress-bar';

@Component({
  selector: 'app-data-loader',
  standalone: true,
  imports: [MatProgressBarModule],
  template: `
    @if (loading()) {
      <div class="api-loading" role="status" aria-live="polite" aria-busy="true">
        <mat-progress-bar mode="indeterminate" />
        <span>{{ message() }}</span>
      </div>
    } @else if (error()) {
      <div class="api-error" role="alert">
        <strong>Data could not be loaded</strong>
        <span>{{ error() }}</span>
      </div>
    }
  `,
  styles: `
    :host {
      display: block;
    }
    .api-loading {
      display: grid;
      gap: 9px;
      margin: 0 0 20px;
      color: #475467;
      font-size: 13px;
    }
    .api-loading mat-progress-bar {
      width: 100%;
      border-radius: 4px;
      --mdc-linear-progress-active-indicator-color: #3975c6;
      --mdc-linear-progress-track-color: #e9eef5;
    }
    .api-error {
      display: flex;
      align-items: flex-start;
      flex-direction: column;
      gap: 5px;
      padding: 18px 20px;
      border: 1px solid #f1d1ce;
      border-radius: 10px;
      background: #fff9f8;
      color: #344054;
      margin: 0 0 16px;
    }
    .api-error strong {
      font-size: 13px;
    }
    .api-error span {
      color: #758195;
      font-size: 12px;
    }
    .api-error strong {
      color: #a33a32;
    }
  `,
})
export class DataLoader {
  readonly loading = input(false);
  readonly error = input<string | null>(null);
  readonly message = input('Loading data from the API…');
}
