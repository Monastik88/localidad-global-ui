import { Routes } from '@angular/router';

export const DIVISIONS_ROUTES: Routes = [
  {
    path: 'new',
    loadComponent: () =>
      import('./pages/create-division/create-division.page').then(m => m.CreateDivisionPage),
  },
  {
    path: ':id/edit',
    loadComponent: () =>
      import('./pages/edit-division/edit-division.page').then(m => m.EditDivisionPage),
  },
  {
    path: '',
    loadComponent: () =>
      import('./pages/division-browser/division-browser.page').then(m => m.DivisionBrowserPage),
  },
];
