import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { FoodService } from '../../Service/Food/food.service';

import { LandingpageComponent } from './landingpage.component';

describe('LandingpageComponent', () => {
  let component: LandingpageComponent;
  let fixture: ComponentFixture<LandingpageComponent>;
  const foodService = {
    getTop4FoodTypes: jasmine.createSpy().and.returnValue(of([
      { food_type: 'Pizza', food_type_cd: 'PI-ZZ', type_desc: '', food_category: '' },
      { food_type: 'Biryani', food_type_cd: 'BI-RY', type_desc: '', food_category: '' },
      { food_type: 'Burger', food_type_cd: 'BU-RG', type_desc: '', food_category: '' },
      { food_type: 'Desserts', food_type_cd: 'DE-SS', type_desc: '', food_category: '' },
      { food_type: 'Extra', food_type_cd: 'EX-TR', type_desc: '', food_category: '' }
    ]))
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LandingpageComponent],
      providers: [
        { provide: FoodService, useValue: foodService },
        provideRouter([])
      ]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(LandingpageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show only the first four API food types with the existing images', () => {
    const cards = fixture.nativeElement.querySelectorAll('.category-card');

    expect(cards.length).toBe(4);
    expect(cards[0].querySelector('h5').textContent.trim()).toBe('Pizza');
    expect(cards[0].querySelector('img').getAttribute('src')).toBe(component.categoryImages[0]);
  });
});
