import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { EMPTY, Subscription, finalize } from 'rxjs';
import { switchMap, tap } from 'rxjs/operators';

import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';

import { Country, CountryService } from '../../../../core/services/country.service';
import { GeoDivisionApiService } from '../../../../core/services/geo-division-api.service';
import { GeoDivision, GeoLevel } from '../../../../core/models/geo-division.model';

@Component({
  standalone: true,
  selector: 'app-division-browser-page',
  imports: [
    RouterLink,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatSelectModule,
    MatTableModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <div style="max-width: 900px; margin: 0 auto; padding: 16px;">
      <mat-card>
        <mat-card-title style="display:flex; align-items:center; justify-content:space-between; margin-bottom: 16px;">
          <span>Divisiones geográficas</span>
          <button mat-raised-button color="primary" routerLink="/divisions/new">
            <mat-icon>add</mat-icon>
            Nueva División
          </button>
        </mat-card-title>

        <mat-card-content>
          <!-- Filtros -->
          <div style="display:flex; gap: 16px; flex-wrap: wrap; margin-bottom: 16px;">
            <mat-form-field appearance="outline" style="flex: 1; min-width: 180px;">
              <mat-label>País</mat-label>
              <mat-select [formControl]="countryCtrl">
                @for (c of countries; track c.isoCode) {
                  <mat-option [value]="c.isoCode">{{ c.name }} ({{ c.isoCode }})</mat-option>
                }
              </mat-select>
            </mat-form-field>

            @if (levels.length > 0) {
              <mat-form-field appearance="outline" style="flex: 1; min-width: 180px;">
                <mat-label>Nivel</mat-label>
                <mat-select [formControl]="levelCtrl">
                  <mat-option [value]="null">Todos los niveles</mat-option>
                  @for (l of levels; track l.id) {
                    <mat-option [value]="l.id">{{ l.name }}</mat-option>
                  }
                </mat-select>
              </mat-form-field>
            }
          </div>

          <!-- Estado de carga -->
          @if (loadingLevels || loadingDivisions) {
            <div style="display:flex; align-items:center; gap: 10px; padding: 12px 0; opacity: 0.7;">
              <mat-spinner diameter="22"></mat-spinner>
              <span>{{ loadingLevels ? 'Cargando niveles...' : 'Cargando divisiones...' }}</span>
            </div>
          }

          <!-- Tabla -->
          @if (!loadingDivisions && divisions.length > 0) {
            <table mat-table [dataSource]="divisions" style="width: 100%;">
              <ng-container matColumnDef="name">
                <th mat-header-cell *matHeaderCellDef>Nombre</th>
                <td mat-cell *matCellDef="let d">{{ d.name }}</td>
              </ng-container>

              <ng-container matColumnDef="code">
                <th mat-header-cell *matHeaderCellDef>Código</th>
                <td mat-cell *matCellDef="let d">{{ d.code || '-' }}</td>
              </ng-container>

              <ng-container matColumnDef="level">
                <th mat-header-cell *matHeaderCellDef>Nivel</th>
                <td mat-cell *matCellDef="let d">{{ levelName(d.levelOrder) }}</td>
              </ng-container>

              <ng-container matColumnDef="id">
                <th mat-header-cell *matHeaderCellDef>ID</th>
                <td mat-cell *matCellDef="let d" style="opacity: 0.6; font-size: 12px;">{{ d.id }}</td>
              </ng-container>

              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef></th>
                <td mat-cell *matCellDef="let d">
                  <div style="display:flex; gap: 6px; justify-content:flex-end;">
                    <button mat-icon-button [routerLink]="['/divisions', d.id, 'edit']" title="Editar">
                      <mat-icon>edit</mat-icon>
                    </button>
                    <button mat-icon-button color="warn"
                      [disabled]="deletingId === d.id"
                      (click)="deleteDivision(d)"
                      title="Eliminar">
                      <mat-icon>delete</mat-icon>
                    </button>
                  </div>
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="columns"></tr>
              <tr mat-row *matRowDef="let row; columns: columns;"></tr>
            </table>
          }

          @if (!loadingDivisions && !loadingLevels && countryCtrl.value && divisions.length === 0 && showEmpty) {
            <p style="opacity: 0.6; padding: 12px 0;">No hay divisiones para mostrar.</p>
          }

          @if (!countryCtrl.value) {
            <p style="opacity: 0.6; padding: 12px 0;">Selecciona un país para ver sus divisiones.</p>
          }
        </mat-card-content>
      </mat-card>
    </div>
  `,
})
export class DivisionBrowserPage implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private countryService = inject(CountryService);
  private geoApi = inject(GeoDivisionApiService);

  countryCtrl = this.fb.control<string | null>(null);
  levelCtrl = this.fb.control<number | null>(null);

  countries: Country[] = [];
  levels: GeoLevel[] = [];
  divisions: GeoDivision[] = [];

  loadingLevels = false;
  loadingDivisions = false;
  showEmpty = false;
  deletingId: number | null = null;

  columns = ['name', 'code', 'level', 'id', 'actions'];

  private subs = new Subscription();

  ngOnInit(): void {
    this.subs.add(
      this.countryService.getAll().subscribe(c => (this.countries = c))
    );

    // País → cargar niveles y resetear nivel
    this.subs.add(
      this.countryCtrl.valueChanges.pipe(
        tap(() => {
          this.levels = [];
          this.divisions = [];
          this.showEmpty = false;
          this.levelCtrl.setValue(null, { emitEvent: false });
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
        this.loadDivisions();
      })
    );

    // Nivel → recargar divisiones
    this.subs.add(
      this.levelCtrl.valueChanges.subscribe(() => this.loadDivisions())
    );
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  levelName(levelOrder: number): string {
    const level = this.levels.find(l => l.order === levelOrder);
    return level ? level.name : `Orden ${levelOrder}`;
  }

  deleteDivision(d: GeoDivision): void {
    if (!confirm(`¿Eliminar "${d.name}"?`)) return;
    this.deletingId = d.id;
    this.geoApi.deleteDivision(d.id)
      .pipe(finalize(() => (this.deletingId = null)))
      .subscribe({
        next: () => this.loadDivisions(),
        error: () => alert('Error al eliminar la división.'),
      });
  }

  private loadDivisions(): void {
    const iso = this.countryCtrl.value;
    if (!iso) return;

    const levelId = this.levelCtrl.value;
    this.divisions = [];
    this.showEmpty = false;
    this.loadingDivisions = true;

    const request$ = levelId
      ? this.geoApi.getDivisionsByLevel(iso, levelId)
      : this.geoApi.getRootDivisions(iso);

    this.subs.add(
      request$.pipe(finalize(() => (this.loadingDivisions = false)))
        .subscribe(divisions => {
          this.divisions = divisions;
          this.showEmpty = true;
        })
    );
  }
}
