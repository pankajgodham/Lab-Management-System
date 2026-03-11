import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/core/services/auth.service';
import { TokenService } from 'src/app/core/services/token.service';
//import { AuthStateService } from 'src/app/core/services/auth-state.service';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent implements OnInit {

  username: string | null = null;

  constructor(
    private authService: AuthService,
    private tokenService: TokenService,
    private router: Router
  ) {}

  ngOnInit(): void {

   
    const user = this.tokenService.getUser();

    if (user) {
      this.username = user.email;
    } else {
      
      this.authService.getMe().subscribe({
        next: (user: any) => {
          this.tokenService.setUser(user);
          this.username = user.name;
        },
        error: () => {
          this.username = null;
        }
      });
    }
  }

  logout() {
    this.authService.logout().subscribe(() => {
      this.tokenService.clear();
      this.router.navigate(['/auth/login']);
    });
  }
}
