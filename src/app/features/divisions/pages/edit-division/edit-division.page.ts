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

import { GeoDivisionApiService } from '../../../../core/services/geo-division-api.service';

@Component({
  selector: 'app-edit-division-page',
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
          <span>Editar División</span>
          <button mat-stroked-button routerLink="/divisions">
            <mat-icon>arrow_back</mat-icon>
            Volver
          </button>
        </mat-card-title>

        <mat-card-content>
          @if (loadingDivision) {
            <div style="display:flex; justify-content:center; padding: 32px;">
              <mat-spinner diameter="40"></mat-spinner>
            </div>
          }
          @if (errorMessage) {
            <p style="color: #c62828; padding: 12px; background: #ffebee; border-radius: 4px; margin-bottom: 16px;">
              {{ errorMessage }}
            </p>
          }
          @if (!loadingDivision) {
            <form [formGroup]="form" (ngSubmit)="submit()" style="display:flex; flex-direction:column; gap: 16px;">
              <mat-form-field appearance="outline">
                <mat-label>Nombre</mat-label>
                <input matInput formControlName="name" maxlength="120">
                @if (form.get('name')?.hasError('required') && form.get('name')?.touched) {
                  <mat-error>El nombre es obligatorio</mat-error>
                }
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Código (opcional)</mat-label>
                <input matInput formControlName="code" maxlength="20">
                <mat-hint>Código INE, código postal, etc. (máx. 20 caracteres)</mat-hint>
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
export class EditDivisionPage implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private geoApi = inject(GeoDivisionApiService);

  divisionId = 0;
  loadingDivision = true;
  submitting = false;
  errorMessage: string | null = null;

  form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(120)]],
    code: ['', Validators.maxLength(20)],
  });

  ngOnInit() {
    this.divisionId = Number(this.route.snapshot.paramMap.get('id'));
    this.geoApi.getDivisionById(this.divisionId).subscribe({
      next: division => {
        this.form.patchValue({ name: division.name, code: division.code ?? '' });
        this.loadingDivision = false;
      },
      error: () => {
        this.errorMessage = 'No se pudo cargar la división.';
        this.loadingDivision = false;
      },
    });
  }

  submit() {
    if (this.form.invalid) return;
    this.errorMessage = null;
    this.submitting = true;

    const { name, code } = this.form.value;
    this.geoApi.updateDivision(this.divisionId, {
      name: name!.trim(),
      code: code?.trim() || null,
    }).pipe(finalize(() => (this.submitting = false)))
      .subscribe({
        next: () => this.router.navigate(['/divisions']),
        error: () => (this.errorMessage = 'Error al guardar los cambios.'),
      });
  }
}
