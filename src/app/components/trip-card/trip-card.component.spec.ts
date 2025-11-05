import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TripCardComponent } from './trip-card.component';
import { Trip } from '../../models/trip';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';

describe('TripCardComponent', () => {
  let fixture: ComponentFixture<TripCardComponent>;
  let component: TripCardComponent;

  const trip: Trip = {
    id: '1',
    title: 'Trip to Testopolis',
    description: 'A nice trip',
    price: 123.45,
    rating: 4,
    nrOfRatings: 50,
    verticalType: 'train',
    tags: ['city'],
    co2: 7.5,
    thumbnailUrl: 'https://example.com/thumb.jpg',
    imageUrl: 'https://example.com/image.jpg',
    creationDate: '2024-01-01T00:00:00Z',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TripCardComponent],
      providers: [provideZonelessChangeDetection(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(TripCardComponent);
    component = fixture.componentInstance;
    component.trip = trip;
    fixture.detectChanges();
  });

  it('should render the trip title', () => {
    const h3: HTMLElement | null = fixture.nativeElement.querySelector('h3');
    expect(h3?.textContent).toContain('Trip to Testopolis');
  });

  it('should display rating and vertical type', () => {
    const text = (fixture.nativeElement as HTMLElement).textContent || '';
    expect(text).toContain('Rating: 4');
    expect(text).toContain('train');
  });

  it('should render the score badge', () => {
    const badge = fixture.nativeElement.querySelector('app-score-badge');
    expect(badge).toBeTruthy();
  });

  it('should fallback to placeholder image on error', () => {
    const img: HTMLImageElement | null = fixture.nativeElement.querySelector('img');
    expect(img).toBeTruthy();
    // Simulate image error
    img!.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    // After error, src should be a data URI placeholder
    expect(img!.getAttribute('src') || '').toContain('data:image/svg+xml');
  });
});
