import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private baseUrl = 'http://localhost:5164/api';

  constructor(private http: HttpClient) {}

  getSummary(): Observable<any> {
    return this.http.get(`${this.baseUrl}/dashboard/summary`);
  }

  getTestOrders(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/TestOrders`);
  }

  getPatients(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/Patients`);
  }

  getReports(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/TestReports`);
  }
}