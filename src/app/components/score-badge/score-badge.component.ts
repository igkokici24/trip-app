import { ChangeDetectionStrategy, Component, Input, computed, signal } from '@angular/core';
import { NgClass, TitleCasePipe } from '@angular/common';

type Tier = 'average' | 'good' | 'awesome';

@Component({
  selector: 'app-score-badge',
  standalone: true,
  imports: [NgClass, TitleCasePipe],
  template: `
    <span
      class="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium"
      [ngClass]="badgeClass()"
      [attr.aria-label]="'score-tier-' + tier()"
    >
      {{ tier() | titlecase }}
    </span>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ScoreBadgeComponent {
  private _rating = signal(0);
  private _nrOfRatings = signal(0);
  private _co2 = signal(0);

  @Input() set rating(value: number) {
    this._rating.set(value ?? 0);
  }
  @Input() set nrOfRatings(value: number) {
    this._nrOfRatings.set(value ?? 0);
  }
  @Input() set co2(value: number) {
    this._co2.set(value ?? 0);
  }

  readonly score = computed(() => {
    const r = Math.max(0, Math.min(5, this._rating()));
    const nr = Math.max(0, this._nrOfRatings());
    const co2 = Math.max(0, this._co2());

    const normalizedRating = r / 5;
    const reviewsWeight = Math.min(1, Math.log10(nr + 1) / 3);
    const co2Penalty = Math.min(1, co2 / 50);
    return normalizedRating * (0.7 + 0.3 * reviewsWeight) - 0.2 * co2Penalty;
  });

  readonly tier = computed<Tier>(() => {
    const s = this.score();
    if (s >= 0.75) return 'awesome';
    if (s >= 0.55) return 'good';
    return 'average';
  });

  readonly badgeClass = computed(() => {
    const t = this.tier();
    if (t === 'awesome') return 'bg-green-100 text-green-800';
    if (t === 'good') return 'bg-blue-100 text-blue-800';
    return 'bg-gray-100 text-gray-800';
  });
}
