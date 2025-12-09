// src/app/core/services/country.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Country {
  id: number;
  name: string;
  isoCode: string;
}

@Injectable({
  providedIn: 'root',
})
export class CountryService {
  // Ajusta el puerto si tu back no está en 8081
  private baseUrl = 'http://localhost:8081/api/countries';

  constructor(private http: HttpClient) {}

  getAll(): Observable<Country[]> {
    return this.http.get<Country[]>(this.baseUrl);
  }

  getByIso(iso: string): Observable<Country> {
    return this.http.get<Country>(`${this.baseUrl}/${iso}`);
  }
}
