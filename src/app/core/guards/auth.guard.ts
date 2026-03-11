import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { TokenService } from '../services/token.service';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {

  constructor(
    private authService: AuthService,
    private tokenService: TokenService,
    private router: Router
  ) {}

  canActivate(): Observable<boolean> {
  
    if (this.authService.currentUser) return of(true);

    
    const storedUser = this.tokenService.getUser();
    if (storedUser) return of(true);

 
    return this.authService.checkAuth().pipe(
      map(isAuth => {
        if (!isAuth) this.router.navigate(['/auth/login']);
        return isAuth;
      })
    );
  }
}