import { inject, Service } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { AuthResponse, AuthUser, NewUser } from '../interfaces/interfaces';
import { HTTPService } from './http.service';
import { UserService } from './user.service';

@Service()
export class AuthService {
  private httpService = inject(HTTPService);
  private userService = inject(UserService);
  private router = inject(Router);

  public login(user: AuthUser): Observable<AuthResponse> {
    return this.httpService.authUser(user).pipe(
      tap((res) => {
        if (res.status === 200 && res.uid && res.name) {
          this.userService.setUser({
            id: res.uid,
            username: res.name,
            email: res.email || user.email,
            role: res.role || 'user',
          });
        }
      }),
    );
  }

  public register(newUser: NewUser): Observable<AuthResponse> {
    return this.httpService.addAccount(newUser);
  }

  public isAuthenticated(): boolean {
    return this.userService.getStoredUser() !== null;
  }

  public isAdmin(): boolean {
    return this.userService.getStoredUser()?.role === 'admin';
  }

  public logout(): void {
    this.userService.clearUser();
    this.router.navigate(['/login']);
  }
}
