import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { GeoDivision } from '../models/geo-division.model';

@Injectable({ providedIn: 'root' })
export class GeoDivisionApiService {
  private http = inject(HttpClient);

  // Si ya tienes un ApiConfigService o environment, mejor; por ahora hardcode simple:
  private baseUrl = 'http://localhost:8081';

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
}
