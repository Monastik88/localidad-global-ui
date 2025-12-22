import { Component, ChangeDetectorRef, inject } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { finalize } from 'rxjs';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { CountryService } from '../../../../app/core/services/country.service';

export interface CountryResponse {
  id: number;
  name: string;
  isoCode: string;
}

@Component({
  selector: 'app-country-list-page',
  templateUrl: './country-list.page.html',
  standalone: true,
  imports: [RouterLink, MatCardModule, MatTableModule, MatButtonModule, MatProgressSpinnerModule]

})
export class CountryListPage {
  private countriesService = inject(CountryService);
  private cdr = inject(ChangeDetectorRef);

  displayedColumns: string[] = ['isoCode', 'name', 'actions'];
  dataSource = new MatTableDataSource<CountryResponse>([]);

  loading = true;
  error: string | null = null;

  ngOnInit() {
    this.loading = true;
    this.error = null;

    this.countriesService.getAll()
      .pipe(finalize(() => {
        this.loading = false;
        this.cdr.markForCheck();
      }))
      .subscribe({
        next: (data) => {
          this.dataSource.data = data ?? [];
          this.cdr.markForCheck();
        },
        error: (err) => {
          console.error(err);
          this.error = 'Error cargando países';
          this.dataSource.data = [];
          this.cdr.markForCheck();
        }
      });
  }
}
