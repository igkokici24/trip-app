import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe, NgOptimizedImage } from '@angular/common';
import { RouterLink, RouterLinkWithHref, ActivatedRoute, Router } from '@angular/router';
import { TripsService } from '../../services/trips.service';
import { Trip, TripSortField, TripSortOrder } from '../../models/trip';
import { ScoreBadgeComponent } from '../../components/score-badge/score-badge.component';
import { SkeletonCardComponent } from '../../components/skeleton-card/skeleton-card.component';
import { TripCardComponent } from '../../components/trip-card/trip-card.component';
import { ButtonComponent } from '../../components/button/button.component';

type SortFieldExtended = TripSortField | 'verticalType';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    RouterLinkWithHref,
    CurrencyPipe,
    DatePipe,
    NgOptimizedImage,
    ScoreBadgeComponent,
    SkeletonCardComponent,
    TripCardComponent,
    ButtonComponent,
  ],
  templateUrl: './home.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent implements OnInit {
  private readonly tripsService = inject(TripsService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly limit = 10;

  readonly sortBy = signal<SortFieldExtended>('creationDate');
  readonly sortOrder = signal<TripSortOrder>('DESC');
  readonly page = signal<number>(1);

  readonly trips = signal<Trip[]>([]);
  readonly loading = signal<boolean>(false);
  readonly error = signal<string | null>(null);
  readonly tripOfTheDay = signal<Trip | null>(null);
  readonly tripOfDayLoading = signal<boolean>(false);

  readonly sortedTrips = computed(() => {
    const list = this.trips();
    const field = this.sortBy();
    const order = this.sortOrder();

    if (!list.length) return list;

    if (field === 'verticalType') {
      const sorted = [...list].sort((a, b) => a.verticalType.localeCompare(b.verticalType));
      return order === 'ASC' ? sorted : sorted.reverse();
    }

    if (field === 'rating') {
      const dir = order === 'ASC' ? 1 : -1;
      const sorted = [...list].sort((a, b) => {
        const scoreA = this.computeScore(a);
        const scoreB = this.computeScore(b);
        if (scoreA !== scoreB) return (scoreA - scoreB) * dir;
        if (a.rating !== b.rating) return (a.rating - b.rating) * dir;
        // prefer more ratings if still equal
        return (a.nrOfRatings - b.nrOfRatings) * dir;
      });
      return sorted;
    }
    // API already returns sorted for supported fields; return as-is
    return list;
  });

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      const hasQueryParams =
        params.has('sortBy') ||
        params.has('sortOrder') ||
        params.has('page') ||
        params.has('limit') ||
        params.has('titleFilter') ||
        params.has('minPrice') ||
        params.has('maxPrice') ||
        params.has('minRating') ||
        params.has('tags');

      if (hasQueryParams) {
        const sortBy = (params.get('sortBy') as SortFieldExtended) || 'creationDate';
        const sortOrder = (params.get('sortOrder') as TripSortOrder) || 'DESC';
        const page = Number(params.get('page') || 1);

        this.sortBy.set(sortBy);
        this.sortOrder.set(sortOrder);
        this.page.set(Number.isFinite(page) && page > 0 ? page : 1);
        this.fetchTrips(false);
      } else {
        // Initial load: only enforce the default page size
        this.fetchTrips(true);
      }
      // Prefill Trip of the Day from cache if available (no network)
      const cached = this.tripsService.getCachedTripOfTheDay();
      if (cached) this.tripOfTheDay.set(cached);
      // Network fetch only on explicit button click
    });
  }

  changeSort(field: SortFieldExtended): void {
    const newParams: Record<string, string> = {
      sortBy: field,
      sortOrder: this.sortOrder(),
      page: String(1),
    };
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: newParams,
      queryParamsHandling: 'merge',
    });
  }

  toggleOrder(): void {
    const order: TripSortOrder = this.sortOrder() === 'ASC' ? 'DESC' : 'ASC';
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { sortOrder: order },
      queryParamsHandling: 'merge',
    });
  }

  goToPage(delta: number): void {
    const next = Math.max(1, this.page() + delta);
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { page: String(next) },
      queryParamsHandling: 'merge',
    });
  }

  private fetchTrips(initialNoParams = false): void {
    this.loading.set(true);
    this.error.set(null);
    const field = this.sortBy();
    const order = this.sortOrder();
    const page = this.page();

    const params = initialNoParams
      ? { limit: this.limit }
      : {
          page,
          limit: this.limit,
          sortBy: field !== 'verticalType' ? (field as TripSortField) : undefined,
          sortOrder: field !== 'verticalType' ? order : undefined,
        };

    this.tripsService.getTrips(params).subscribe({
      next: (data) => {
        this.trips.set(
          field === 'verticalType' ? this.sortLocallyByVerticalType(data, order) : data
        );
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set('Failed to load trips');
        this.loading.set(false);
        console.error(err);
      },
    });
  }

  private sortLocallyByVerticalType(data: Trip[], order: TripSortOrder): Trip[] {
    const sorted = [...data].sort((a, b) => a.verticalType.localeCompare(b.verticalType));
    return order === 'ASC' ? sorted : sorted.reverse();
  }

  private computeScore(t: Trip): number {
    const r = Math.max(0, Math.min(5, t.rating));
    const nr = Math.max(0, t.nrOfRatings);
    const co2 = Math.max(0, t.co2);
    const normalizedRating = r / 5;
    const reviewsWeight = Math.min(1, Math.log10(nr + 1) / 3);
    const co2Penalty = Math.min(1, co2 / 50);
    return normalizedRating * (0.7 + 0.3 * reviewsWeight) - 0.2 * co2Penalty;
  }

  showTripOfTheDay(): void {
    if (this.tripOfTheDay() || this.tripOfDayLoading()) return; // already loaded or loading
    this.tripOfDayLoading.set(true);
    this.tripsService.getTripOfTheDay().subscribe({
      next: (t) => {
        this.tripOfTheDay.set(t);
        this.tripOfDayLoading.set(false);
      },
      error: () => this.tripOfDayLoading.set(false),
    });
  }
}
