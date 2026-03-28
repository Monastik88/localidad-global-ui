import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  GeoDivision, GeoLevel,
  CreateDivisionRequest, UpdateDivisionRequest,
  CreateLevelRequest, UpdateLevelRequest,
} from '../models/geo-division.model';

@Injectable({ providedIn: 'root' })
export class GeoDivisionApiService {
  private http = inject(HttpClient);

  private baseUrl = 'http://localhost:8081';

  // --- Divisiones ---

  getRootDivisions(countryIso: string): Observable<GeoDivision[]> {
    return this.http.get<GeoDivision[]>(
      `${this.baseUrl}/api/countries/${countryIso}/divisions/root`
    );
  }

  getChildren(parentId: number): Observable<GeoDivision[]> {
    return this.http.get<GeoDivision[]>(
      `${this.baseUrl}/api/divisions/${parentId}/children`
    );
  }

  getDivisionsByLevel(isoCode: string, levelId: number): Observable<GeoDivision[]> {
    return this.http.get<GeoDivision[]>(
      `${this.baseUrl}/api/countries/${isoCode}/divisions/by-level/${levelId}`
    );
  }

  getDivisionById(id: number): Observable<GeoDivision> {
    return this.http.get<GeoDivision>(`${this.baseUrl}/api/divisions/${id}`);
  }

  createDivision(body: CreateDivisionRequest): Observable<GeoDivision> {
    return this.http.post<GeoDivision>(`${this.baseUrl}/api/divisions`, body);
  }

  updateDivision(id: number, body: UpdateDivisionRequest): Observable<GeoDivision> {
    return this.http.put<GeoDivision>(`${this.baseUrl}/api/divisions/${id}`, body);
  }

  deleteDivision(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/api/divisions/${id}`);
  }

  // --- Niveles ---

  getLevelsByCountry(isoCode: string): Observable<GeoLevel[]> {
    return this.http.get<GeoLevel[]>(
      `${this.baseUrl}/api/countries/${isoCode}/levels`
    );
  }

  createLevel(isoCode: string, body: CreateLevelRequest): Observable<GeoLevel> {
    return this.http.post<GeoLevel>(
      `${this.baseUrl}/api/countries/${isoCode}/levels`, body
    );
  }

  updateLevel(isoCode: string, levelId: number, body: UpdateLevelRequest): Observable<GeoLevel> {
    return this.http.put<GeoLevel>(
      `${this.baseUrl}/api/countries/${isoCode}/levels/${levelId}`, body
    );
  }

  deleteLevel(isoCode: string, levelId: number): Observable<void> {
    return this.http.delete<void>(
      `${this.baseUrl}/api/countries/${isoCode}/levels/${levelId}`
    );
  }
}
