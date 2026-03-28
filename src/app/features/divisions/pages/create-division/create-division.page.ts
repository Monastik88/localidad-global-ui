import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { EMPTY, Subscription, finalize } from 'rxjs';
import { switchMap, tap } from 'rxjs/operators';

import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';

import { Country, CountryService } from '../../../../core/services/country.service';
import { GeoDivisionApiService } from '../../../../core/services/geo-division-api.service';
import { GeoDivision, GeoLevel } from '../../../../core/models/geo-division.model';

@Component({
  selector: 'app-create-division-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatCardModule,
    MatFormFieldModule,
    MatSelectModule,
    MatInputModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatIconModule,
  ],
  template: `
    <div style="max-width: 600px; margin: 0 auto; padding: 16px;">
      <mat-card>
        <mat-card-title style="display:flex; align-items:center; justify-content:space-between; margin-bottom: 16px;">
          <span>Nueva División Geográfica</span>
          <button mat-stroked-button routerLink="/divisions">
            <mat-icon>arrow_back</mat-icon>
            Volver
          </button>
        </mat-card-title>

        <mat-card-content>
          @if (successMessage) {
            <p style="color: #2e7d32; padding: 12px; background: #e8f5e9; border-radius: 4px; margin-bottom: 16px;">
              {{ successMessage }}
            </p>
          }
          @if (errorMessage) {
            <p style="color: #c62828; padding: 12px; background: #ffebee; border-radius: 4px; margin-bottom: 16px;">
              {{ errorMessage }}
            </p>
          }

          <form [formGroup]="form" (ngSubmit)="submit()" style="display:flex; flex-direction:column; gap: 16px;">

            <!-- Paso 1: País -->
            <mat-form-field appearance="outline">
              <mat-label>País</mat-label>
              <mat-select formControlName="countryIso">
                @for (c of countries; track c.isoCode) {
                  <mat-option [value]="c.isoCode">{{ c.name }} ({{ c.isoCode }})</mat-option>
                }
              </mat-select>
              @if (form.get('countryIso')?.hasError('required') && form.get('countryIso')?.touched) {
                <mat-error>Seleccione un país</mat-error>
              }
            </mat-form-field>

            <!-- Paso 2: Nivel -->
            @if (loadingLevels) {
              <div style="display:flex; align-items:center; gap: 10px; opacity: 0.7;">
                <mat-spinner diameter="22"></mat-spinner>
                <span>Cargando niveles...</span>
              </div>
            }
            @if (!loadingLevels && levels.length > 0) {
              <mat-form-field appearance="outline">
                <mat-label>Nivel</mat-label>
                <mat-select formControlName="levelId">
                  @for (l of levels; track l.id) {
                    <mat-option [value]="l.id">{{ l.name }}</mat-option>
                  }
                </mat-select>
                @if (form.get('levelId')?.hasError('required') && form.get('levelId')?.touched) {
                  <mat-error>Seleccione un nivel</mat-error>
                }
              </mat-form-field>
            }

            <!-- Paso 3: División padre -->
            @if (loadingParents) {
              <div style="display:flex; align-items:center; gap: 10px; opacity: 0.7;">
                <mat-spinner diameter="22"></mat-spinner>
                <span>Cargando divisiones padre...</span>
              </div>
            }
            @if (!loadingParents && showParentSelector) {
              <mat-form-field appearance="outline">
                <mat-label>División padre</mat-label>
                <mat-select formControlName="parentId">
                  @for (d of parentDivisions; track d.id) {
                    <mat-option [value]="d.id">{{ d.name }}</mat-option>
                  }
                </mat-select>
                @if (form.get('parentId')?.hasError('required') && form.get('parentId')?.touched) {
                  <mat-error>Seleccione una división padre</mat-error>
                }
              </mat-form-field>
            }

            <!-- Paso 4: Nombre y Código -->
            <mat-form-field appearance="outline">
              <mat-label>Nombre</mat-label>
              <input matInput formControlName="name" maxlength="120" placeholder="Ej. Santiago">
              @if (form.get('name')?.hasError('required') && form.get('name')?.touched) {
                <mat-error>El nombre es obligatorio</mat-error>
              }
              @if (form.get('name')?.hasError('maxlength')) {
                <mat-error>Máximo 120 caracteres</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Código (opcional)</mat-label>
              <input matInput formControlName="code" maxlength="20" placeholder="Ej. 13101">
              <mat-hint>Código INE, código postal, etc. (máx. 20 caracteres)</mat-hint>
            </mat-form-field>

            <div style="display:flex; justify-content:flex-end;">
              <button mat-raised-button color="primary" type="submit" [disabled]="form.invalid || submitting">
                @if (submitting) {
                  <mat-spinner diameter="18" style="display:inline-block; margin-right: 8px;"></mat-spinner>
                }
                Crear División
              </button>
            </div>

          </form>
        </mat-card-content>
      </mat-card>
    </div>
  `,
})
export class CreateDivisionPage implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private countryService = inject(CountryService);
  private geoApi = inject(GeoDivisionApiService);

  form = this.fb.group({
    countryIso: ['', Validators.required],
    levelId: [null as number | null, Validators.required],
    parentId: [null as number | null],
    name: ['', [Validators.required, Validators.maxLength(120)]],
    code: ['', Validators.maxLength(20)],
  });

  countries: Country[] = [];
  levels: GeoLevel[] = [];
  parentDivisions: GeoDivision[] = [];

  loadingLevels = false;
  loadingParents = false;
  showParentSelector = false;
  submitting = false;
  successMessage: string | null = null;
  errorMessage: string | null = null;

  private subs = new Subscription();

  ngOnInit(): void {
    this.subs.add(
      this.countryService.getAll().subscribe(c => (this.countries = c))
    );

    // Paso 1 → 2: al cambiar país, cargar niveles
    this.subs.add(
      this.form.get('countryIso')!.valueChanges.pipe(
        tap(() => {
          this.levels = [];
          this.form.get('levelId')!.setValue(null); // emite para limpiar paso 3
        }),
        switchMap(iso => {
          if (!iso) return EMPTY;
          this.loadingLevels = true;
          return this.geoApi.getLevelsByCountry(iso).pipe(
            finalize(() => (this.loadingLevels = false))
          );
        })
      ).subscribe(levels => {
        this.levels = levels.sort((a, b) => a.order - b.order);
      })
    );

    // Paso 2 → 3: al cambiar nivel, determinar si mostrar selector de padre
    this.subs.add(
      this.form.get('levelId')!.valueChanges.pipe(
        tap(() => {
          this.showParentSelector = false;
          this.parentDivisions = [];
          this.form.get('parentId')!.setValue(null, { emitEvent: false });
          this.form.get('parentId')!.clearValidators();
          this.form.get('parentId')!.updateValueAndValidity();
        }),
        switchMap(levelId => {
          if (!levelId) return EMPTY;
          const level = this.levels.find(l => l.id === levelId);
          if (!level || level.order === 1) return EMPTY;
          const parentLevel = this.levels.find(l => l.order === level.order - 1);
          if (!parentLevel) return EMPTY;
          const iso = this.form.get('countryIso')!.value;
          if (!iso) return EMPTY;
          this.loadingParents = true;
          return this.geoApi.getDivisionsByLevel(iso, parentLevel.id).pipe(
            finalize(() => (this.loadingParents = false))
          );
        })
      ).subscribe(divisions => {
        this.parentDivisions = divisions;
        this.showParentSelector = true;
        this.form.get('parentId')!.setValidators(Validators.required);
        this.form.get('parentId')!.updateValueAndValidity();
      })
    );
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  submit(): void {
    if (this.form.invalid) return;
    this.successMessage = null;
    this.errorMessage = null;

    const { countryIso, levelId, parentId, name, code } = this.form.value;
    this.submitting = true;

    this.geoApi.createDivision({
      name: name!.trim(),
      code: code?.trim() || null,
      countryIso: countryIso!,
      levelId: levelId!,
      parentId: parentId ?? null,
    }).pipe(finalize(() => (this.submitting = false)))
      .subscribe({
        next: () => {
          this.router.navigate(['/divisions']);
        },
        error: () => {
          this.errorMessage = 'Error al crear la división. Intente nuevamente.';
        },
      });
  }
}
