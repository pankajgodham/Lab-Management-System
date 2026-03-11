import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ReportService {
  private apiUrl = 'http://localhost:5164/api/TestReports';

  constructor(private http: HttpClient) {}

  addReport(data: any): Observable<any> {
    return this.http.post(this.apiUrl, data);
  }

  getAllReports(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

  updateReport(id: number, data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, data);
  }

  getReportDetails(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}/details`);
  }

  getReportsByDoctor(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/doctor`);
  }
}