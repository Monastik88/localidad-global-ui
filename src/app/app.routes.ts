import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'countries',
    pathMatch: 'full',
  },
  {
    path: 'countries',
    loadChildren: () =>
      import('../app/features/countries/countries.routes').then(m => m.COUNTRIES_ROUTES),
  },
  {
    path: 'divisions',
    loadChildren: () =>
      import('../app/features/divisions/divisions.routes').then(m => m.DIVISIONS_ROUTES),
  },
  {
    path: 'countries/:isoCode/divisions',
    loadComponent: () =>
      import('../app/features/divisions/pages/country-divisions-page/country-divisions-page.component')
        .then(m => m.CountryDivisionsPageComponent),
  },
  {
    path: 'import',
    loadComponent: () =>
      import('../app/features/import/import.page').then(m => m.ImportPage),
  },
];
