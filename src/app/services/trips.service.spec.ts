import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TripsService } from './trips.service';
import { Trip } from '../models/trip';
import { API_BASE_URL } from '../tokens/api.tokens';

describe('TripsService', () => {
  let service: TripsService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        provideZonelessChangeDetection(),
        { provide: API_BASE_URL, useValue: '/Prod/v1' },
      ],
    });
    service = TestBed.inject(TripsService);
    httpMock = TestBed.inject(HttpTestingController);
    localStorage.clear();
  });

  afterEach(() => httpMock.verify());

  it('should fetch trips with query params', () => {
    service.getTrips({ sortBy: 'price', sortOrder: 'ASC', page: 2, limit: 10 }).subscribe();
    const req = httpMock.expectOne((r) => r.url.includes('/Prod/v1/trips'));
    expect(req.request.params.get('sortBy')).toBe('price');
    expect(req.request.params.get('sortOrder')).toBe('ASC');
    expect(req.request.params.get('page')).toBe('2');
    expect(req.request.params.get('limit')).toBe('10');
    req.flush([] as Trip[]);
  });

  it('should fetch a trip by id', () => {
    let received!: Trip;
    service.getTrip('abc').subscribe((t) => (received = t));
    const req = httpMock.expectOne('/Prod/v1/trips/abc');
    const payload = { id: 'abc' } as Trip;
    req.flush(payload);
    expect(received).toEqual(payload);
  });

  it('should cache trip of the day per day in localStorage', () => {
    const todayKey = `trip-of-the-day:${new Date().getUTCFullYear()}-${String(
      new Date().getUTCMonth() + 1
    ).padStart(2, '0')}-${String(new Date().getUTCDate()).padStart(2, '0')}`;
    const trip = { id: 'x' } as Trip;

    service.getTripOfTheDay().subscribe((t) => expect(t).toEqual(trip));
    const req = httpMock.expectOne('/Prod/v1/trips/random/trip-of-the-day');
    req.flush(trip);

    // second call should hit cache
    service.getTripOfTheDay().subscribe((t) => expect(t).toEqual(trip));
    httpMock.expectNone('/Prod/v1/trips/random/trip-of-the-day');

    const cached = JSON.parse(localStorage.getItem(todayKey) || '{}');
    expect(cached.id).toBe('x');
  });

  it('getCachedTripOfTheDay returns item only for current UTC day', () => {
    const trip = { id: 'cached' } as Trip;
    try {
      jasmine.clock().install();
      // Mock to a fixed UTC date
      const today = new Date('2025-01-01T10:00:00Z');
      jasmine.clock().mockDate(today);
      const todayKey = `trip-of-the-day:2025-01-01`;
      localStorage.setItem(todayKey, JSON.stringify(trip));

      // Should be found for the same day
      expect(service.getCachedTripOfTheDay()).toEqual(trip);

      // Move clock to following day; cache key no longer matches
      const tomorrow = new Date('2025-01-02T10:00:00Z');
      jasmine.clock().mockDate(tomorrow);
      expect(service.getCachedTripOfTheDay()).toBeNull();
    } finally {
      jasmine.clock().uninstall();
    }
  });
});
