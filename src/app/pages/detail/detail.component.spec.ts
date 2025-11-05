import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DetailComponent } from './detail.component';
import {
  ActivatedRoute,
  provideRouter,
  withComponentInputBinding,
  convertToParamMap,
} from '@angular/router';
import { TripsService } from '../../services/trips.service';
import { of } from 'rxjs';
import { Trip } from '../../models/trip';
import { provideZonelessChangeDetection } from '@angular/core';

class TripsServiceStub {
  getTrip() {
    const trip: Trip = {
      id: '1',
      title: 'A',
      description: 'Desc',
      price: 100,
      rating: 4,
      nrOfRatings: 10,
      verticalType: 'bus',
      tags: ['x'],
      co2: 5,
      thumbnailUrl: 'https://example.com/a.jpg',
      imageUrl: 'https://example.com/a.jpg',
      creationDate: '2024-01-01T00:00:00Z',
    };
    return of(trip);
  }
}

describe('DetailComponent', () => {
  let fixture: ComponentFixture<DetailComponent>;
  let component: DetailComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DetailComponent],
      providers: [
        provideRouter(
          [{ path: 'trip/:id', component: DetailComponent }],
          withComponentInputBinding()
        ),
        { provide: TripsService, useClass: TripsServiceStub },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap({ id: '1' }) } },
        },
        provideZonelessChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should load and display trip', () => {
    expect(component.trip()).toBeTruthy();
  });
});
