import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class TestParameterService {
  private baseUrl = 'http://localhost:5164/api/TestParameters';

  constructor(private http: HttpClient) {}

  getByTestId(testId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/byTest/${testId}`);
  }

  create(payload: any): Observable<any> {
    return this.http.post<any>(this.baseUrl, payload);
  }

  update(id: number, payload: any): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/${id}`, payload);
  }

  delete(id: number): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/${id}`);
  }
}