import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { CountryService } from '../../../../../app/core/services/country.service';

@Component({
  selector: 'app-edit-country-page',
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
          <span>Editar País{{ isoCode ? ' — ' + isoCode : '' }}</span>
          <button mat-stroked-button routerLink="/countries">
            <mat-icon>arrow_back</mat-icon>
            Volver
          </button>
        </mat-card-title>

        <mat-card-content>
          @if (loadingCountry) {
            <div style="display:flex; justify-content:center; padding: 32px;">
              <mat-spinner diameter="40"></mat-spinner>
            </div>
          }
          @if (errorMessage) {
            <p style="color: #c62828; padding: 12px; background: #ffebee; border-radius: 4px; margin-bottom: 16px;">
              {{ errorMessage }}
            </p>
          }
          @if (!loadingCountry) {
            <form [formGroup]="form" (ngSubmit)="submit()" style="display:flex; flex-direction:column; gap: 16px;">
              <mat-form-field appearance="outline">
                <mat-label>Nombre</mat-label>
                <input matInput formControlName="name" maxlength="100">
                @if (form.get('name')?.hasError('required') && form.get('name')?.touched) {
                  <mat-error>El nombre es obligatorio</mat-error>
                }
              </mat-form-field>

              <div style="display:flex; justify-content:flex-end;">
                <button mat-raised-button color="primary" type="submit" [disabled]="form.invalid || submitting">
                  @if (submitting) {
                    <mat-spinner diameter="18" style="display:inline-block; margin-right: 8px;"></mat-spinner>
                  }
                  Guardar cambios
                </button>
              </div>
            </form>
          }
        </mat-card-content>
      </mat-card>
    </div>
  `,
})
export class EditCountryPage implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private countryService = inject(CountryService);

  isoCode = '';
  loadingCountry = true;
  submitting = false;
  errorMessage: string | null = null;

  form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
  });

  ngOnInit() {
    this.isoCode = this.route.snapshot.paramMap.get('isoCode') ?? '';
    this.countryService.getByIso(this.isoCode).subscribe({
      next: country => {
        this.form.patchValue({ name: country.name });
        this.loadingCountry = false;
      },
      error: () => {
        this.errorMessage = 'No se pudo cargar el país.';
        this.loadingCountry = false;
      },
    });
  }

  submit() {
    if (this.form.invalid) return;
    this.errorMessage = null;
    this.submitting = true;

    this.countryService.update(this.isoCode, { name: this.form.value.name!.trim() })
      .pipe(finalize(() => (this.submitting = false)))
      .subscribe({
        next: () => this.router.navigate(['/countries']),
        error: () => (this.errorMessage = 'Error al guardar los cambios.'),
      });
  }
}
