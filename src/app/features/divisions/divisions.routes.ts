import { Routes } from '@angular/router';

export const DIVISIONS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/division-browser/division-browser.page').then(
        m => m.DivisionBrowserPage
      ),
  },
];
