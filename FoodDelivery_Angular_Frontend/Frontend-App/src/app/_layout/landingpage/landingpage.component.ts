import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { foodTypeModel } from '../../Models/foodType';
import { FoodService } from '../../Service/Food/food.service';

@Component({
  selector: 'app-landingpage',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './landingpage.component.html',
  styleUrl: './landingpage.component.css'
})
export class LandingpageComponent implements OnInit {
  readonly categoryImages = [
    'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1559847844-5315695dadae?auto=format&fit=crop&w=500&q=80'
  ];
  foodTypes: foodTypeModel[] = [];
  foodTypesError = false;

  constructor(private foodService: FoodService) {}

  ngOnInit(): void {
    this.foodService.getTop4FoodTypes().subscribe({
      next: (foodTypes) => {
        this.foodTypes = foodTypes.slice(0, this.categoryImages.length);
      },
      error: () => {
        this.foodTypesError = true;
      }
    });
  }
}
