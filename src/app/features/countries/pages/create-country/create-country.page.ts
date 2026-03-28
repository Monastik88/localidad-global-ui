import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { CountryService } from '../../../../../app/core/services/country.service';

@Component({
  selector: 'app-create-country-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <div style="max-width: 500px; margin: 0 auto; padding: 16px;">
      <mat-card>
        <mat-card-title style="display:flex; align-items:center; justify-content:space-between; margin-bottom: 16px;">
          <span>Nuevo País</span>
          <button mat-stroked-button routerLink="/countries">
            <mat-icon>arrow_back</mat-icon>
            Volver
          </button>
        </mat-card-title>

        <mat-card-content>
          @if (errorMessage) {
            <p style="color: #c62828; padding: 12px; background: #ffebee; border-radius: 4px; margin-bottom: 16px;">
              {{ errorMessage }}
            </p>
          }

          <form [formGroup]="form" (ngSubmit)="submit()" style="display:flex; flex-direction:column; gap: 16px;">
            <mat-form-field appearance="outline">
              <mat-label>Código ISO</mat-label>
              <input matInput formControlName="isoCode" maxlength="3" placeholder="Ej. CL">
              <mat-hint>2 o 3 letras, ej. CL, ARG, ESP</mat-hint>
              @if (form.get('isoCode')?.hasError('required') && form.get('isoCode')?.touched) {
                <mat-error>El código ISO es obligatorio</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Nombre</mat-label>
              <input matInput formControlName="name" maxlength="100" placeholder="Ej. Chile">
              @if (form.get('name')?.hasError('required') && form.get('name')?.touched) {
                <mat-error>El nombre es obligatorio</mat-error>
              }
            </mat-form-field>

            <div style="display:flex; justify-content:flex-end;">
              <button mat-raised-button color="primary" type="submit" [disabled]="form.invalid || submitting">
                @if (submitting) {
                  <mat-spinner diameter="18" style="display:inline-block; margin-right: 8px;"></mat-spinner>
                }
                Crear País
              </button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>
    </div>
  `,
})
export class CreateCountryPage {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private countryService = inject(CountryService);

  form = this.fb.group({
    isoCode: ['', [Validators.required, Validators.maxLength(3)]],
    name: ['', [Validators.required, Validators.maxLength(100)]],
  });

  submitting = false;
  errorMessage: string | null = null;

  submit() {
    if (this.form.invalid) return;
    this.errorMessage = null;
    this.submitting = true;

    const { isoCode, name } = this.form.value;
    this.countryService.create({ isoCode: isoCode!.toUpperCase().trim(), name: name!.trim() })
      .pipe(finalize(() => (this.submitting = false)))
      .subscribe({
        next: () => this.router.navigate(['/countries']),
        error: () => (this.errorMessage = 'Error al crear el país. Intente nuevamente.'),
      });
  }
}
