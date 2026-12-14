import { computed, effect, inject, Service, signal } from '@angular/core';
import { Game } from '../interfaces/interfaces';
import { UserService } from './user.service';

@Service()
export class FavoritesService {
  private userService = inject(UserService);

  public readonly items = signal<Game[]>([]);
  public readonly favCount = computed(() => this.items().length);

  constructor() {
    effect(() => {
      const user = this.userService.userSignal();
      this.items.set(user ? this.load(user.id) : []);
    });
  }

  private storageKey(userId: string): string {
    return `cplay_fav_${userId}`;
  }

  private load(userId: string): Game[] {
    try {
      const raw = localStorage.getItem(this.storageKey(userId));
      return raw ? (JSON.parse(raw) as Game[]) : [];
    } catch {
      return [];
    }
  }

  private save(items: Game[]): void {
    const user = this.userService.userSignal();
    if (user) {
      localStorage.setItem(this.storageKey(user.id), JSON.stringify(items));
    }
  }

  public isFavorite(gameId: string): boolean {
    return this.items().some((item) => item.id === gameId);
  }

  public toggleFavorite(game: Game): void {
    const updated = this.isFavorite(game.id)
      ? this.items().filter((item) => item.id !== game.id)
      : [...this.items(), game];
    this.items.set(updated);
    this.save(updated);
  }

  public removeFavorite(gameId: string): void {
    const updated = this.items().filter((item) => item.id !== gameId);
    this.items.set(updated);
    this.save(updated);
  }
}
