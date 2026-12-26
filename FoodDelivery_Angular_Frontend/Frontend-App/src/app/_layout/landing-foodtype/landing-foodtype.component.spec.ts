import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { BehaviorSubject, of } from 'rxjs';
import { LandingService } from '../../Service/Landing/landing.service';

import { LandingFoodtypeComponent } from './landing-foodtype.component';

describe('LandingFoodtypeComponent', () => {
  let component: LandingFoodtypeComponent;
  let fixture: ComponentFixture<LandingFoodtypeComponent>;
  const queryParamMap = new BehaviorSubject(convertToParamMap({
    food_type_code: 'BI-RY',
    food_type: 'Biryani'
  }));
  const landingService = {
    getSupplierByFoodType: jasmine.createSpy().and.returnValue(of([]))
  };

  beforeEach(async () => {
    queryParamMap.next(convertToParamMap({
      food_type_code: 'BI-RY',
      food_type: 'Biryani'
    }));
    await TestBed.configureTestingModule({
      imports: [LandingFoodtypeComponent],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            queryParamMap: queryParamMap.asObservable()
          }
        },
        { provide: LandingService, useValue: landingService }
      ]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(LandingFoodtypeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load suppliers using the food type code from the route', () => {
    expect(landingService.getSupplierByFoodType).toHaveBeenCalledWith('BI-RY');
    expect(component.searchTerm).toBe('Biryani');
  });

  it('should not request suppliers when the route has no food type code', () => {
    landingService.getSupplierByFoodType.calls.reset();
    queryParamMap.next(convertToParamMap({}));

    expect(landingService.getSupplierByFoodType).not.toHaveBeenCalled();
    expect(component.foodTypeLoadError).toContain('food type code is required');
  });
});
