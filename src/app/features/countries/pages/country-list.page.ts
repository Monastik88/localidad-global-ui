import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { CountryService, Country } from '../../../../app/core/services/country.service';

@Component({
  selector: 'app-country-list-page',
  templateUrl: './country-list.page.html',
  standalone: true,
  imports: [
    RouterLink,
    MatCardModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
})
export class CountryListPage implements OnInit {
  private countriesService = inject(CountryService);

  displayedColumns = ['isoCode', 'name', 'actions'];
  dataSource = new MatTableDataSource<Country>([]);

  loading = true;
  error: string | null = null;
  deletingIso: string | null = null;

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading = true;
    this.error = null;
    this.countriesService.getAll().subscribe({
      next: data => {
        this.dataSource.data = data ?? [];
        this.loading = false;
      },
      error: () => {
        this.error = 'Error cargando países';
        this.loading = false;
      },
    });
  }

  delete(isoCode: string) {
    if (!confirm(`¿Eliminar el país ${isoCode}?`)) return;
    this.deletingIso = isoCode;
    this.countriesService.delete(isoCode).subscribe({
      next: () => {
        this.deletingIso = null;
        this.load();
      },
      error: () => {
        this.deletingIso = null;
        alert('Error al eliminar el país');
      },
    });
  }
}
