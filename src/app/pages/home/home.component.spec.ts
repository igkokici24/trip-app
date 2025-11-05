import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HomeComponent } from './home.component';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { TripsService } from '../../services/trips.service';
import { of } from 'rxjs';
import { Trip } from '../../models/trip';
import { provideZonelessChangeDetection } from '@angular/core';

class TripsServiceStub {
  getTrips() {
    const trips: Trip[] = [
      {
        id: '1',
        title: 'A',
        description: '',
        price: 100,
        rating: 4,
        nrOfRatings: 10,
        verticalType: 'bus',
        tags: [],
        co2: 5,
        thumbnailUrl: 'https://example.com/a.jpg',
        imageUrl: 'https://example.com/a.jpg',
        creationDate: '2024-01-01T00:00:00Z',
      },
      {
        id: '2',
        title: 'B',
        description: '',
        price: 200,
        rating: 5,
        nrOfRatings: 20,
        verticalType: 'air',
        tags: [],
        co2: 10,
        thumbnailUrl: 'https://example.com/b.jpg',
        imageUrl: 'https://example.com/b.jpg',
        creationDate: '2024-01-02T00:00:00Z',
      },
    ];
    return of(trips);
  }
  getTripOfTheDay() {
    return of();
  }
  getCachedTripOfTheDay() {
    return null;
  }
}

describe('HomeComponent', () => {
  let fixture: ComponentFixture<HomeComponent>;
  let component: HomeComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [
        provideRouter([{ path: '', component: HomeComponent }], withComponentInputBinding()),
        { provide: TripsService, useClass: TripsServiceStub },
        provideZonelessChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should sort by verticalType client-side when selected', () => {
    component.trips.set([
      {
        id: '1',
        title: 'A',
        description: '',
        price: 100,
        rating: 4,
        nrOfRatings: 10,
        verticalType: 'bus',
        tags: [],
        co2: 5,
        thumbnailUrl: 'https://example.com/a.jpg',
        imageUrl: 'https://example.com/a.jpg',
        creationDate: '2024-01-01T00:00:00Z',
      },
      {
        id: '2',
        title: 'B',
        description: '',
        price: 200,
        rating: 5,
        nrOfRatings: 20,
        verticalType: 'air',
        tags: [],
        co2: 10,
        thumbnailUrl: 'https://example.com/b.jpg',
        imageUrl: 'https://example.com/b.jpg',
        creationDate: '2024-01-02T00:00:00Z',
      },
    ]);
    component.sortBy.set('verticalType');
    component.sortOrder.set('ASC');
    const sorted = component.sortedTrips();
    expect(sorted[0].verticalType).toBe('air');
    expect(sorted[1].verticalType).toBe('bus');
  });
});
