import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';

import { GeoDivisionApiService } from '../../../../../app/core/services/geo-division-api.service';
import { GeoLevel } from '../../../../../app/core/models/geo-division.model';

@Component({
  selector: 'app-levels-manager-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatCardModule,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatCheckboxModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <div style="max-width: 800px; margin: 0 auto; padding: 16px; display:flex; flex-direction:column; gap: 24px;">

      <!-- Encabezado -->
      <mat-card>
        <mat-card-title style="display:flex; align-items:center; justify-content:space-between; margin-bottom: 8px;">
          <span>Niveles de {{ isoCode }}</span>
          <button mat-stroked-button routerLink="/countries">
            <mat-icon>arrow_back</mat-icon>
            Volver
          </button>
        </mat-card-title>
      </mat-card>

      <!-- Tabla de niveles -->
      <mat-card>
        <mat-card-title style="margin-bottom: 12px;">Niveles existentes</mat-card-title>
        <mat-card-content>
          @if (loading) {
            <div style="display:flex; align-items:center; gap: 10px; opacity: 0.7;">
              <mat-spinner diameter="22"></mat-spinner>
              <span>Cargando niveles...</span>
            </div>
          } @else if (levels.length === 0) {
            <p style="opacity: 0.6;">No hay niveles configurados para este país.</p>
          } @else {
            <table mat-table [dataSource]="levels" style="width: 100%;">
              <ng-container matColumnDef="order">
                <th mat-header-cell *matHeaderCellDef>Orden</th>
                <td mat-cell *matCellDef="let l">{{ l.order }}</td>
              </ng-container>
              <ng-container matColumnDef="name">
                <th mat-header-cell *matHeaderCellDef>Nombre</th>
                <td mat-cell *matCellDef="let l">{{ l.name }}</td>
              </ng-container>
              <ng-container matColumnDef="leaf">
                <th mat-header-cell *matHeaderCellDef>Hoja</th>
                <td mat-cell *matCellDef="let l">
                  <mat-icon [style.color]="l.leaf ? '#2e7d32' : '#9e9e9e'">
                    {{ l.leaf ? 'check_circle' : 'radio_button_unchecked' }}
                  </mat-icon>
                </td>
              </ng-container>
              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef>Acciones</th>
                <td mat-cell *matCellDef="let l">
                  <div style="display:flex; gap: 8px;">
                    <button mat-stroked-button (click)="startEdit(l)">
                      <mat-icon>edit</mat-icon>
                    </button>
                    <button mat-stroked-button color="warn"
                      [disabled]="deletingId === l.id"
                      (click)="deleteLevel(l.id)">
                      <mat-icon>delete</mat-icon>
                    </button>
                  </div>
                </td>
              </ng-container>
              <tr mat-header-row *matHeaderRowDef="columns"></tr>
              <tr mat-row *matRowDef="let row; columns: columns;"></tr>
            </table>
          }
        </mat-card-content>
      </mat-card>

      <!-- Formulario crear / editar -->
      <mat-card>
        <mat-card-title style="margin-bottom: 12px;">
          {{ editingLevel ? 'Editar nivel' : 'Agregar nivel' }}
        </mat-card-title>
        <mat-card-content>
          @if (formError) {
            <p style="color: #c62828; padding: 10px; background: #ffebee; border-radius: 4px; margin-bottom: 12px;">
              {{ formError }}
            </p>
          }
          <form [formGroup]="form" (ngSubmit)="submit()" style="display:flex; flex-direction:column; gap: 16px;">
            <mat-form-field appearance="outline">
              <mat-label>Nombre</mat-label>
              <input matInput formControlName="name" maxlength="80" placeholder="Ej. Región">
              @if (form.get('name')?.hasError('required') && form.get('name')?.touched) {
                <mat-error>El nombre es obligatorio</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Orden</mat-label>
              <input matInput type="number" formControlName="order" min="1">
              @if (form.get('order')?.hasError('required') && form.get('order')?.touched) {
                <mat-error>El orden es obligatorio</mat-error>
              }
            </mat-form-field>

            <mat-checkbox formControlName="leaf">
              Es nivel hoja (leaf) — no puede tener hijos
            </mat-checkbox>

            <div style="display:flex; gap: 8px; justify-content:flex-end;">
              @if (editingLevel) {
                <button mat-stroked-button type="button" (click)="cancelEdit()">Cancelar</button>
              }
              <button mat-raised-button color="primary" type="submit" [disabled]="form.invalid || submitting">
                @if (submitting) {
                  <mat-spinner diameter="18" style="display:inline-block; margin-right: 8px;"></mat-spinner>
                }
                {{ editingLevel ? 'Guardar cambios' : 'Agregar nivel' }}
              </button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>

    </div>
  `,
})
export class LevelsManagerPage implements OnInit {
  private route = inject(ActivatedRoute);
  private geoApi = inject(GeoDivisionApiService);
  private fb = inject(FormBuilder);

  isoCode = '';
  levels: GeoLevel[] = [];
  loading = false;
  submitting = false;
  deletingId: number | null = null;
  editingLevel: GeoLevel | null = null;
  formError: string | null = null;

  columns = ['order', 'name', 'leaf', 'actions'];

  form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(80)]],
    order: [null as number | null, Validators.required],
    leaf: [false],
  });

  ngOnInit() {
    this.isoCode = this.route.snapshot.paramMap.get('isoCode') ?? '';
    this.loadLevels();
  }

  loadLevels() {
    this.loading = true;
    this.geoApi.getLevelsByCountry(this.isoCode)
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: levels => (this.levels = levels.sort((a, b) => a.order - b.order)),
        error: () => (this.formError = 'Error cargando niveles.'),
      });
  }

  startEdit(level: GeoLevel) {
    this.editingLevel = level;
    this.form.patchValue({ name: level.name, order: level.order, leaf: level.leaf });
    this.formError = null;
  }

  cancelEdit() {
    this.editingLevel = null;
    this.form.reset({ leaf: false });
    this.formError = null;
  }

  submit() {
    if (this.form.invalid) return;
    this.formError = null;
    this.submitting = true;

    const { name, order, leaf } = this.form.value;
    const body = { name: name!.trim(), order: order!, leaf: leaf ?? false };

    const request$ = this.editingLevel
      ? this.geoApi.updateLevel(this.isoCode, this.editingLevel.id, body)
      : this.geoApi.createLevel(this.isoCode, body);

    request$.pipe(finalize(() => (this.submitting = false))).subscribe({
      next: () => {
        this.cancelEdit();
        this.loadLevels();
      },
      error: () => (this.formError = 'Error al guardar el nivel.'),
    });
  }

  deleteLevel(id: number) {
    if (!confirm('¿Eliminar este nivel?')) return;
    this.deletingId = id;
    this.geoApi.deleteLevel(this.isoCode, id)
      .pipe(finalize(() => (this.deletingId = null)))
      .subscribe({
        next: () => this.loadLevels(),
        error: () => alert('Error al eliminar el nivel.'),
      });
  }
}
