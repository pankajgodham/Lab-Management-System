// src/app/models/test-order.model.ts
export interface Patient {
  id?: number;
  name: string;
  age: number;
  gender: string;
  phone: string;
}

export interface CreateTestOrderDto {
  patient: Patient;
  doctorId: number;
  labTestIds: number[];
}

export interface TestOrder {
  id: number;
  patientId: number;
  doctorId: number;
  orderDate: Date;
  status: string; 
  doctorName?: string;  
  patientName?: string;
  orderedBy: string; 
}

export interface TestOrderDetails {
  orderId: number;
  patientName: string;
  patientAge: number;
  patientGender: string;
  patientPhone: string;
  doctorName: string;
  orderDate: Date;
  tests: TestDetail[];
}

export interface TestDetail {
  testId: number;
  testName: string;
  price: number;
}

export interface Doctor {
  id: number;
  name: string;
  email: string;
  specialization?: string;
  phone?: string;
}

export interface LabTest {
  id: number;
  testName: string;
  description?: string;
  price: number;
}