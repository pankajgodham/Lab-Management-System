import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class TokenService {

  private user: any = null;

  // ─── User ───────────────────────────────────────────
  setUser(user: any) {
    this.user = user;
    localStorage.setItem('currentUser', JSON.stringify({
      name: user.name,
      email: user.email,
      role: user.role,
      userId: user.userId,
      doctorId: user.doctorId ?? null
    }));
  }

  getUser() {
    if (!this.user) {
      const stored = localStorage.getItem('currentUser');
      if (stored) this.user = JSON.parse(stored);
    }
    return this.user;
  }

  getRole(): string | null { return this.getUser()?.role || null; }
  getEmail(): string | null { return this.getUser()?.email || null; }
  getUserId(): string | null { return this.getUser()?.userId || null; }
  getName(): string | null { return this.getUser()?.name || null; }
  getDoctorId(): number | null { return this.getUser()?.doctorId || null; }
  isLoggedIn(): boolean { return !!this.getAccessToken(); } // ✅ token-based check

  // ─── Tokens ─────────────────────────────────────────
  setTokens(accessToken: string, refreshToken: string) {
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
  }

  getAccessToken(): string | null {
    return localStorage.getItem('accessToken');
  }

  getRefreshToken(): string | null {
    return localStorage.getItem('refreshToken');
  }

  setAccessToken(token: string) {
    localStorage.setItem('accessToken', token);
  }

  // ─── Clear ──────────────────────────────────────────
  clear() {
    this.user = null;
    localStorage.removeItem('currentUser');
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
  }
}