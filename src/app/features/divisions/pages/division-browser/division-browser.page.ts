// src/app/features/divisions/pages/division-browser/division-browser.page.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';

@Component({
  standalone: true,
  selector: 'app-division-browser-page',
  imports: [CommonModule, MatCardModule],
  template: `
    <mat-card>
      <h1>Divisiones geográficas</h1>
      <p>Pronto: explorador de regiones / provincias / comunas / etc.</p>
    </mat-card>
  `,
})
export class DivisionBrowserPage {}
