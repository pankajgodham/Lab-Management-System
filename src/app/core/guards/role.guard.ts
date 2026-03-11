import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { TokenService } from '../services/token.service';
import { Observable, of } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class RoleGuard implements CanActivate {

  constructor(private tokenService: TokenService, private authService: AuthService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): Observable<boolean> {
    const allowedRoles = route.data['roles'] as string[];

    const user = this.tokenService.getUser();
    if (user) {
      if (!allowedRoles.includes(user.role)) {
        this.router.navigate(['/auth/login']);
        return of(false);
      }
      return of(true);
    }

    // Wait for /me API
    return this.authService.checkAuth().pipe(
      map(isAuth => {
        if (!isAuth) {
          this.router.navigate(['/auth/login']);
          return false;
        }
        const userAfter = this.tokenService.getUser();
        if (!allowedRoles.includes(userAfter.role)) {
          this.router.navigate(['/auth/login']);
          return false;
        }
        return true;
      })
    );
  }
}