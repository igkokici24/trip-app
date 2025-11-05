import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ScoreBadgeComponent } from './score-badge.component';
import { provideZonelessChangeDetection } from '@angular/core';

describe('ScoreBadgeComponent', () => {
  let fixture: ComponentFixture<ScoreBadgeComponent>;
  let component: ScoreBadgeComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ScoreBadgeComponent],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(ScoreBadgeComponent);
    component = fixture.componentInstance;
  });

  it('should compute tiers', () => {
    component.rating = 5;
    component.nrOfRatings = 1000;
    component.co2 = 1;
    expect(component.tier()).toBe('awesome');

    component.rating = 4;
    component.nrOfRatings = 50;
    component.co2 = 10;
    expect(component.tier()).toBe('good');

    component.rating = 2.5;
    component.nrOfRatings = 1;
    component.co2 = 50;
    expect(component.tier()).toBe('average');
  });
});
