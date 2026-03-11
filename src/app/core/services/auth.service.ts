import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, of, tap, Observable, throwError } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { LoginModel } from 'src/app/Shared/Models/Login.Model';
import { RegisterModel } from 'src/app/Shared/Models/Register.Model';
import { TokenService } from './token.service';

@Injectable({ providedIn: 'root' })
export class AuthService {

  private baseUrl = 'http://localhost:5164/api/auth';
  currentUser: any = null;
  isLoggedIn: boolean = false;

  constructor(
    private http: HttpClient,
    private router: Router,
    private tokenService: TokenService
  ) {}

  login(data: LoginModel) {
    return this.http.post<any>(`${this.baseUrl}/login`, data).pipe(
      tap((res) => {
        this.tokenService.setTokens(res.accessToken, res.refreshToken);
        this.isLoggedIn = true;
      })
    );
  }

  checkAuth(): Observable<boolean> {
    if (!this.tokenService.getAccessToken()) {
      return of(false);
    }

    return this.http.get<any>(`${this.baseUrl}/me`).pipe(
      map(user => {
        this.currentUser = user;
        this.isLoggedIn = true;
        this.tokenService.setUser(user);
        return true;
      }),
      catchError(() => {
        return this.refreshToken().pipe(
          switchMap(() => this.http.get<any>(`${this.baseUrl}/me`)),
          map(user => {
            this.currentUser = user;
            this.isLoggedIn = true;
            this.tokenService.setUser(user);
            return true;
          }),
          catchError(() => {
            this.tokenService.clear();
            return of(false);
          })
        );
      })
    );
  }

  refreshToken(): Observable<any> {
    const refreshToken = this.tokenService.getRefreshToken();

    if (!refreshToken) {
      return throwError(() => new Error('No refresh token'));
    }

    return this.http.post<any>(`${this.baseUrl}/refresh`, { refreshToken }).pipe(
      tap((res) => {
        this.tokenService.setAccessToken(res.accessToken);
      }),
      catchError((error) => {
        this.tokenService.clear();
        this.router.navigate(['/auth/login']);
        return throwError(() => error);
      })
    );
  }

  logout() {
    const refreshToken = this.tokenService.getRefreshToken();
    this.tokenService.clear();
    this.isLoggedIn = false;
    this.currentUser = null;

    return this.http.post(`${this.baseUrl}/logout`, { refreshToken }).pipe(
      tap(() => this.router.navigate(['/auth/login'])),
      catchError(() => {
        this.router.navigate(['/auth/login']);
        return of(null);
      })
    );
  }

  register(data: RegisterModel) {
    return this.http.post(`${this.baseUrl}/register`, data);
  }

  forgotPassword(email: string) {
    return this.http.post(
      `${this.baseUrl}/forgot-password`,
      JSON.stringify(email),
      { headers: { 'Content-Type': 'application/json' } }
    );
  }
getMe() {
  return this.http.get(`${this.baseUrl}/me`);
}
  verifyOtp(email: string, otp: string) {
    return this.http.post(`${this.baseUrl}/verify-otp?email=${email}&otp=${otp}`, {});
  }

  resetPassword(email: string, newPassword: string) {
    return this.http.post(
      `${this.baseUrl}/reset-password?email=${email}&newPassword=${newPassword}`,
      {}
    );
  }
}