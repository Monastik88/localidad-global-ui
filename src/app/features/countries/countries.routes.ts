import { Routes } from '@angular/router';

export const COUNTRIES_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/country-list.page').then(m => m.CountryListPage),
  },
  {
    path: 'new',
    loadComponent: () =>
      import('./pages/create-country/create-country.page').then(m => m.CreateCountryPage),
  },
  {
    path: ':isoCode/edit',
    loadComponent: () =>
      import('./pages/edit-country/edit-country.page').then(m => m.EditCountryPage),
  },
  {
    path: ':isoCode/levels',
    loadComponent: () =>
      import('./pages/levels-manager/levels-manager.page').then(m => m.LevelsManagerPage),
  },
];
