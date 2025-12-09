// src/app/features/countries/pages/country-list/country-list.page.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatButtonModule } from '@angular/material/button';

import { CountryService, Country } from '../../../core/services/country.service';

@Component({
  standalone: true,
  selector: 'app-country-list-page',
  imports: [
    CommonModule,
    MatCardModule,
    MatTableModule,
    MatProgressSpinnerModule,
    MatButtonModule,
  ],
  templateUrl: './country-list.page.html',
  styleUrls: ['./country-list.page.scss'],
})
export class CountryListPage implements OnInit {
  countries: Country[] = [];
  loading = false;
  displayedColumns = ['isoCode', 'name', 'actions'];

  constructor(private countryService: CountryService) {}

  ngOnInit(): void {
    this.loadCountries();
  }

  loadCountries(): void {
    this.loading = true;
    this.countryService.getAll().subscribe({
      next: (data) => {
        this.countries = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading countries', err);
        this.loading = false;
      },
    });
  }

  viewDetails(country: Country): void {
    // Más adelante navegaremos a un detalle o a las divisiones del país
    console.log('Ver detalles de', country);
  }
}
