import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of, tap, map } from 'rxjs';
import { Trip, TripQueryParams } from '../models/trip';
import { API_BASE_URL } from '../tokens/api.tokens';

@Injectable({ providedIn: 'root' })
export class TripsService {
  private readonly http = inject(HttpClient);
  private readonly apiBase = inject(API_BASE_URL);

  getTrips(params: TripQueryParams = {}): Observable<Trip[]> {
    let httpParams = new HttpParams();
    if (params.sortBy) httpParams = httpParams.set('sortBy', params.sortBy);
    if (params.sortOrder) httpParams = httpParams.set('sortOrder', params.sortOrder);
    if (params.titleFilter) httpParams = httpParams.set('titleFilter', params.titleFilter);
    if (params.minPrice != null) httpParams = httpParams.set('minPrice', params.minPrice);
    if (params.maxPrice != null) httpParams = httpParams.set('maxPrice', params.maxPrice);
    if (params.minRating != null) httpParams = httpParams.set('minRating', params.minRating);
    if (params.tags?.length) httpParams = httpParams.set('tags', params.tags.join(','));
    if (params.page != null) httpParams = httpParams.set('page', params.page);
    if (params.limit != null) httpParams = httpParams.set('limit', params.limit);

    return this.http
      .get<Trip[] | { items: Trip[]; total?: number; page?: number; limit?: number }>(
        `${this.apiBase}/trips`,
        { params: httpParams }
      )
      .pipe(
        map((res) => {
          if (Array.isArray(res)) return res;
          if (res && Array.isArray((res as any).items)) return (res as any).items as Trip[];
          return [] as Trip[];
        })
      );
  }

  getTrip(id: string): Observable<Trip> {
    return this.http.get<Trip>(`${this.apiBase}/trips/${id}`);
  }

  getTripOfTheDay(): Observable<Trip> {
    const key = this.getTripOfDayStorageKey();
    const cached = this.readFromLocalStorage<Trip>(key);
    if (cached) return of(cached);
    return this.http
      .get<Trip>(`${this.apiBase}/trips/random/trip-of-the-day`)
      .pipe(tap((trip) => this.writeToLocalStorage(key, trip)));
  }

  getCachedTripOfTheDay(): Trip | null {
    return this.readFromLocalStorage<Trip>(this.getTripOfDayStorageKey());
  }

  private getTripOfDayStorageKey(): string {
    const today = new Date();
    const y = today.getUTCFullYear();
    const m = String(today.getUTCMonth() + 1).padStart(2, '0');
    const d = String(today.getUTCDate()).padStart(2, '0');
    return `trip-of-the-day:${y}-${m}-${d}`;
  }

  private readFromLocalStorage<T>(key: string): T | null {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  }

  private writeToLocalStorage(key: string, value: unknown): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // ignore
    }
  }
}
