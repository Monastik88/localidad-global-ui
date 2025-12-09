import { Routes } from '@angular/router';

export const COUNTRIES_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/country-list.page').then(
        m => m.CountryListPage
      ),
  },
];
