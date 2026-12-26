import { Component } from '@angular/core';
import { FooterComponent } from '../footer/footer.component';
import { HeaderComponent } from '../header/header.component';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DataTablesModule } from 'angular-datatables';
import { ActivatedRoute, RouterLink, RouterLinkActive } from '@angular/router';
import { LandingService } from '../../Service/Landing/landing.service';
import { supplierByFoodTypeModel } from '../../Models/supplierByFoodType';

@Component({
  selector: 'app-landing-foodtype',
  standalone: true,
  imports: [
    FooterComponent,
    HeaderComponent,
    SidebarComponent,
    FormsModule,
    CommonModule,
    DataTablesModule,
    RouterLink,
    RouterLinkActive,
  ],
  templateUrl: './landing-foodtype.component.html',
  styleUrl: './landing-foodtype.component.css'
})
export class LandingFoodtypeComponent {
  searchTerm = '';
  resultCount = 0;
  foodTypeId = '';
  foodTypeLoadError = '';

  quickFilters = ['Fast delivery', 'Top rated', 'Pure Veg', 'Offers', 'Open now', '₹300-₹500'];

  supplierByFoodTypeModel: supplierByFoodTypeModel[] = [];

  constructor(private route: ActivatedRoute, private landingServ: LandingService) {

  }

  ngOnInit(): void {
    this.route.queryParamMap.subscribe(params => {
      this.foodTypeId = params.get('food_type_code') || '';
      this.searchTerm = params.get('food_type') || this.foodTypeId;
      this.supplierByFoodTypeModel = [];
      this.foodTypeLoadError = '';

      if (!this.foodTypeId) {
        this.foodTypeLoadError = 'A food type code is required to load restaurants.';
        return;
      }

      this.landingServ.getSupplierByFoodType(this.foodTypeId).subscribe({
        next: (q) => {
          this.supplierByFoodTypeModel = q.map((item: any) => ({
            ...item,
            image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80'
          }));
          this.resultCount = this.supplierByFoodTypeModel.length;
        },
        error: () => {
          this.foodTypeLoadError = 'Restaurants could not be loaded. Please try again later.';
        }
      });
    });
  }
}
