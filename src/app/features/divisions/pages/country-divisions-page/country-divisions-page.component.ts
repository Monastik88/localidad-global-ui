import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { GeoDivisionApiService } from '../../../../core/services/geo-division-api.service';
import { GeoDivision } from '../../../../core/models/geo-division.model';
import { switchMap } from 'rxjs/operators';
import { BehaviorSubject, combineLatest, of } from 'rxjs';

// Angular Material
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-country-divisions-page',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatButtonModule,
    MatCardModule,
    MatListModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './country-divisions-page.component.html',
})
export class CountryDivisionsPageComponent {
  private route = inject(ActivatedRoute);
  private api = inject(GeoDivisionApiService);

  // “navegación” simple: dónde estoy parado
  private selectedParentId$ = new BehaviorSubject<number | null>(null);

  countryIso$ = this.route.paramMap.pipe(
    switchMap((params) => of((params.get('isoCode') || '').toUpperCase()))
  );

  // Root o children según selección
  divisions$ = combineLatest([this.countryIso$, this.selectedParentId$]).pipe(
    switchMap(([iso, parentId]) => {
      if (!iso) return of([]);
      return parentId === null
        ? this.api.getRootDivisions(iso)
        : this.api.getChildren(parentId);
    })
  );

  // Para mostrar un “breadcrumb” simple
  currentParentId: number | null = null;

  goToRoot() {
    this.currentParentId = null;
    this.selectedParentId$.next(null);
  }

  openChildren(div: GeoDivision) {
    this.currentParentId = div.id;
    this.selectedParentId$.next(div.id);
  }
}
