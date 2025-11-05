import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe, NgOptimizedImage } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Trip } from '../../models/trip';
import { ScoreBadgeComponent } from '../score-badge/score-badge.component';

@Component({
  selector: 'app-trip-card',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    CurrencyPipe,
    DatePipe,
    NgOptimizedImage,
    ScoreBadgeComponent,
  ],
  template: `
    <li class="rounded border overflow-hidden hover:shadow transition">
      <a [routerLink]="['/trip', trip.id]" queryParamsHandling="preserve" class="block">
        <img
          [ngSrc]="useFallback ? fallbackUrl : trip.thumbnailUrl"
          width="400"
          height="240"
          class="h-48 w-full object-cover"
          [alt]="trip.title"
          (error)="onImgError()"
        />
        <div class="p-3 space-y-1">
          <div class="flex items-center justify-between">
            <h3 class="font-medium truncate" [title]="trip.title">{{ trip.title }}</h3>
            <app-score-badge
              [rating]="trip.rating"
              [nrOfRatings]="trip.nrOfRatings"
              [co2]="trip.co2"
            />
          </div>
          <div class="text-sm text-gray-600 flex items-center gap-3">
            <span>{{ trip.price | currency }}</span>
            <span>Rating: {{ trip.rating }}</span>
            <span>{{ trip.verticalType }}</span>
          </div>
          <div class="text-xs text-gray-500">
            Created: {{ trip.creationDate | date : 'mediumDate' }}
          </div>
        </div>
      </a>
    </li>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TripCardComponent {
  @Input({ required: true }) trip!: Trip;
  useFallback = false;
  readonly fallbackUrl =
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" width="400" height="240">
        <rect width="400" height="240" fill="#e5e7eb"/>
        <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#6b7280" font-family="Arial, Helvetica, sans-serif" font-size="16">Image not available</text>
      </svg>
    `);

  onImgError(): void {
    if (!this.useFallback) {
      this.useFallback = true;
    }
  }
}
