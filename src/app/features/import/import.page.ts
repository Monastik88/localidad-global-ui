import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';

import { NgTemplateOutlet } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTabsModule } from '@angular/material/tabs';

import { ImportApiService, ImportResult } from '../../core/services/import-api.service';
import { CountryService, Country } from '../../core/services/country.service';
import { MatSelectModule } from '@angular/material/select';

@Component({
  selector: 'app-import-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    NgTemplateOutlet,
    MatCardModule,
    MatTabsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <div style="max-width: 700px; margin: 0 auto; padding: 16px;">
      <mat-card>
        <mat-card-title style="margin-bottom: 16px;">Importación masiva por CSV</mat-card-title>
        <mat-card-content>
          <mat-tab-group>

            <!-- TAB: Países -->
            <mat-tab label="Países">
              <div style="padding: 16px 0;">
                <p style="opacity: 0.7; margin-bottom: 16px;">
                  Sube un CSV con columnas: <code>isoCode,name</code>
                </p>
                <div style="display:flex; flex-direction:column; gap: 16px;">
                  <input #fileCountries type="file" accept=".csv" style="display:none"
                    (change)="onFileSelected($event, 'countries')">
                  <div style="display:flex; gap: 12px; align-items:center;">
                    <button mat-stroked-button (click)="fileCountries.click()">
                      <mat-icon>upload_file</mat-icon>
                      Seleccionar archivo
                    </button>
                    <span style="opacity: 0.7;">{{ selectedFiles['countries']?.name || 'Ningún archivo seleccionado' }}</span>
                  </div>
                  <div>
                    <button mat-raised-button color="primary"
                      [disabled]="!selectedFiles['countries'] || importing['countries']"
                      (click)="import('countries')">
                      @if (importing['countries']) {
                        <mat-spinner diameter="18" style="display:inline-block; margin-right: 8px;"></mat-spinner>
                      }
                      Importar países
                    </button>
                  </div>
                  @if (results['countries']) {
                    <ng-container *ngTemplateOutlet="resultTpl; context: { $implicit: results['countries'] }"></ng-container>
                  }
                </div>
              </div>
            </mat-tab>

            <!-- TAB: Niveles -->
            <mat-tab label="Niveles">
              <div style="padding: 16px 0;">
                <p style="opacity: 0.7; margin-bottom: 16px;">
                  Sube un CSV con columnas: <code>name,order,leaf</code>
                </p>
                <div style="display:flex; flex-direction:column; gap: 16px;">
                  <mat-form-field appearance="outline">
                    <mat-label>País</mat-label>
                    <mat-select [formControl]="isoLevels">
                      @for (c of countries; track c.isoCode) {
                        <mat-option [value]="c.isoCode">{{ c.name }} ({{ c.isoCode }})</mat-option>
                      }
                    </mat-select>
                  </mat-form-field>
                  <input #fileLevels type="file" accept=".csv" style="display:none"
                    (change)="onFileSelected($event, 'levels')">
                  <div style="display:flex; gap: 12px; align-items:center;">
                    <button mat-stroked-button (click)="fileLevels.click()">
                      <mat-icon>upload_file</mat-icon>
                      Seleccionar archivo
                    </button>
                    <span style="opacity: 0.7;">{{ selectedFiles['levels']?.name || 'Ningún archivo seleccionado' }}</span>
                  </div>
                  <div>
                    <button mat-raised-button color="primary"
                      [disabled]="!selectedFiles['levels'] || !isoLevels.value || importing['levels']"
                      (click)="import('levels')">
                      @if (importing['levels']) {
                        <mat-spinner diameter="18" style="display:inline-block; margin-right: 8px;"></mat-spinner>
                      }
                      Importar niveles
                    </button>
                  </div>
                  @if (results['levels']) {
                    <ng-container *ngTemplateOutlet="resultTpl; context: { $implicit: results['levels'] }"></ng-container>
                  }
                </div>
              </div>
            </mat-tab>

            <!-- TAB: Divisiones -->
            <mat-tab label="Divisiones">
              <div style="padding: 16px 0;">
                <p style="opacity: 0.7; margin-bottom: 16px;">
                  Sube un CSV con columnas: <code>name,code,levelId,parentId</code>
                </p>
                <div style="display:flex; flex-direction:column; gap: 16px;">
                  <mat-form-field appearance="outline">
                    <mat-label>País</mat-label>
                    <mat-select [formControl]="isoDivisions">
                      @for (c of countries; track c.isoCode) {
                        <mat-option [value]="c.isoCode">{{ c.name }} ({{ c.isoCode }})</mat-option>
                      }
                    </mat-select>
                  </mat-form-field>
                  <input #fileDivisions type="file" accept=".csv" style="display:none"
                    (change)="onFileSelected($event, 'divisions')">
                  <div style="display:flex; gap: 12px; align-items:center;">
                    <button mat-stroked-button (click)="fileDivisions.click()">
                      <mat-icon>upload_file</mat-icon>
                      Seleccionar archivo
                    </button>
                    <span style="opacity: 0.7;">{{ selectedFiles['divisions']?.name || 'Ningún archivo seleccionado' }}</span>
                  </div>
                  <div>
                    <button mat-raised-button color="primary"
                      [disabled]="!selectedFiles['divisions'] || !isoDivisions.value || importing['divisions']"
                      (click)="import('divisions')">
                      @if (importing['divisions']) {
                        <mat-spinner diameter="18" style="display:inline-block; margin-right: 8px;"></mat-spinner>
                      }
                      Importar divisiones
                    </button>
                  </div>
                  @if (results['divisions']) {
                    <ng-container *ngTemplateOutlet="resultTpl; context: { $implicit: results['divisions'] }"></ng-container>
                  }
                </div>
              </div>
            </mat-tab>

          </mat-tab-group>
        </mat-card-content>
      </mat-card>
    </div>

    <!-- Template resultado -->
    <ng-template #resultTpl let-r>
      <div style="padding: 12px; border-radius: 4px; background: #f5f5f5; font-size: 14px;">
        <div style="display:flex; gap: 24px; flex-wrap: wrap;">
          <span style="color: #2e7d32;">Insertados: <strong>{{ r.inserted }}</strong></span>
          <span style="color: #1565c0;">Actualizados: <strong>{{ r.updated }}</strong></span>
          <span style="color: #e65100;">Omitidos: <strong>{{ r.skipped }}</strong></span>
          <span style="color: #c62828;">Errores: <strong>{{ r.errors.length }}</strong></span>
        </div>
        @if (r.errors.length > 0) {
          <ul style="margin: 8px 0 0 0; padding-left: 16px; color: #c62828;">
            @for (e of r.errors; track e) {
              <li>{{ e }}</li>
            }
          </ul>
        }
      </div>
    </ng-template>
  `,
})
export class ImportPage {
  private importApi = inject(ImportApiService);
  private countryService = inject(CountryService);
  private fb = inject(FormBuilder);

  countries: Country[] = [];
  selectedFiles: Record<string, File | null> = { countries: null, levels: null, divisions: null };
  importing: Record<string, boolean> = { countries: false, levels: false, divisions: false };
  results: Record<string, ImportResult | null> = { countries: null, levels: null, divisions: null };

  isoLevels = this.fb.control<string | null>(null, Validators.required);
  isoDivisions = this.fb.control<string | null>(null, Validators.required);

  constructor() {
    this.countryService.getAll().subscribe(c => (this.countries = c));
  }

  onFileSelected(event: Event, type: string) {
    const input = event.target as HTMLInputElement;
    this.selectedFiles[type] = input.files?.[0] ?? null;
    this.results[type] = null;
  }

  import(type: 'countries' | 'levels' | 'divisions') {
    const file = this.selectedFiles[type];
    if (!file) return;

    this.importing[type] = true;
    this.results[type] = null;

    let request$;
    if (type === 'countries') {
      request$ = this.importApi.importCountries(file);
    } else if (type === 'levels') {
      request$ = this.importApi.importLevels(this.isoLevels.value!, file);
    } else {
      request$ = this.importApi.importDivisions(this.isoDivisions.value!, file);
    }

    request$.pipe(finalize(() => (this.importing[type] = false)))
      .subscribe({
        next: result => (this.results[type] = result),
        error: () => (this.results[type] = { inserted: 0, updated: 0, skipped: 0, errors: ['Error en la importación.'] }),
      });
  }
}
