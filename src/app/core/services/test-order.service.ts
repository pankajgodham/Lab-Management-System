import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CreateTestOrderDto, Doctor, LabTest, TestOrder, TestOrderDetails } from 'src/app/Shared/Models/test-order.model';

@Injectable({ providedIn: 'root' })
export class TestOrderService {
  private apiUrl = 'http://localhost:5164/api';

  constructor(private http: HttpClient) {}

  createOrder(order: CreateTestOrderDto): Observable<any> {
    return this.http.post(`${this.apiUrl}/TestOrder`, order);
  }

  getAllOrders(): Observable<TestOrder[]> {
    return this.http.get<TestOrder[]>(`${this.apiUrl}/TestOrder`);
  }

  getOrderById(id: number): Observable<TestOrder> {
    return this.http.get<TestOrder>(`${this.apiUrl}/TestOrder/${id}`);
  }

  getOrderDetails(id: number): Observable<TestOrderDetails> {
    return this.http.get<TestOrderDetails>(`${this.apiUrl}/TestOrder/${id}/details`);
  }

  deleteOrder(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/TestOrder/${id}`);
  }

  getAllDoctors(): Observable<Doctor[]> {
    return this.http.get<Doctor[]>(`${this.apiUrl}/Doctor`);
  }

  getAllLabTests(): Observable<LabTest[]> {
    return this.http.get<LabTest[]>(`${this.apiUrl}/LabTest`);
  }
}