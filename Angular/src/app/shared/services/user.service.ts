import { inject, Service, signal, WritableSignal } from '@angular/core';
import { User } from '../interfaces/interfaces';
import { HTTPService } from './http.service';

const USER_STORAGE_KEY = 'cplay_user';

@Service()
export class UserService {
  private httpService = inject(HTTPService);
  public readonly userSignal: WritableSignal<User | null> = signal(this.loadStoredUser());

  private loadStoredUser(): User | null {
    try {
      const raw = localStorage.getItem(USER_STORAGE_KEY);
      if (!raw) {
        return null;
      }
      const parsed = JSON.parse(raw) as User;
      return parsed && parsed.id && parsed.username ? parsed : null;
    } catch {
      return null;
    }
  }

  public setUser(user: User): void {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    this.userSignal.set(user);
  }

  public clearUser(): void {
    localStorage.removeItem(USER_STORAGE_KEY);
    this.userSignal.set(null);
  }

  public getStoredUser(): User | null {
    if (!this.userSignal()) {
      const stored = this.loadStoredUser();
      if (stored) {
        this.userSignal.set(stored);
      }
    }
    return this.userSignal();
  }

  public getUserData() {
    return this.httpService.getUserData();
  }
}
