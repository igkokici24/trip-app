import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe, NgOptimizedImage } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TripsService } from '../../services/trips.service';
import { Trip } from '../../models/trip';
import { ScoreBadgeComponent } from '../../components/score-badge/score-badge.component';

@Component({
  selector: 'app-trip-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    CurrencyPipe,
    DatePipe,
    NgOptimizedImage,
    ScoreBadgeComponent,
  ],
  templateUrl: './detail.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly tripsService = inject(TripsService);

  readonly trip = signal<Trip | null>(null);
  readonly error = signal<string | null>(null);
  readonly loading = signal<boolean>(true);

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.error.set('Missing trip id');
      return;
    }
    this.tripsService.getTrip(id).subscribe({
      next: (t) => {
        this.trip.set(t);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Failed to load trip');
        this.loading.set(false);
      },
    });
  }
}
