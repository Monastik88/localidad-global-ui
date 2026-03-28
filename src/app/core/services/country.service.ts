// src/app/core/services/country.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Country {
  id: number;
  name: string;
  isoCode: string;
}

export interface CreateCountryRequest {
  isoCode: string;
  name: string;
}

export interface UpdateCountryRequest {
  name: string;
}

@Injectable({
  providedIn: 'root',
})
export class CountryService {
  private baseUrl = 'http://localhost:8081/api/countries';

  constructor(private http: HttpClient) {}

  getAll(): Observable<Country[]> {
    return this.http.get<Country[]>(this.baseUrl);
  }

  getByIso(iso: string): Observable<Country> {
    return this.http.get<Country>(`${this.baseUrl}/${iso}`);
  }

  create(body: CreateCountryRequest): Observable<Country> {
    return this.http.post<Country>(this.baseUrl, body);
  }

  update(isoCode: string, body: UpdateCountryRequest): Observable<Country> {
    return this.http.put<Country>(`${this.baseUrl}/${isoCode}`, body);
  }

  delete(isoCode: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${isoCode}`);
  }
}
