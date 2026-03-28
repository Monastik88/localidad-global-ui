import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ImportResult {
  inserted: number;
  updated: number;
  skipped: number;
  errors: string[];
}

@Injectable({ providedIn: 'root' })
export class ImportApiService {
  private http = inject(HttpClient);
  private baseUrl = 'http://localhost:8081';

  importCountries(file: File): Observable<ImportResult> {
    const form = new FormData();
    form.append('file', file);
    return this.http.post<ImportResult>(`${this.baseUrl}/api/import/countries`, form);
  }

  importLevels(isoCode: string, file: File): Observable<ImportResult> {
    const form = new FormData();
    form.append('file', file);
    return this.http.post<ImportResult>(
      `${this.baseUrl}/api/import/levels?countryIso=${isoCode}`, form
    );
  }

  importDivisions(isoCode: string, file: File): Observable<ImportResult> {
    const form = new FormData();
    form.append('file', file);
    return this.http.post<ImportResult>(
      `${this.baseUrl}/api/import/divisions?countryIso=${isoCode}`, form
    );
  }
}
