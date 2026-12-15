import { computed, effect, inject, Service, signal } from '@angular/core';
import { Game } from '../interfaces/interfaces';
import { UserService } from './user.service';

const GUEST_FAV_KEY = 'cplay_fav_guest';

@Service()
export class FavoritesService {
  private userService = inject(UserService);

  public readonly items = signal<Game[]>([]);
  public readonly favCount = computed(() => this.items().length);

  constructor() {
    effect(() => {
      const user = this.userService.userSignal();
      if (!user) {
        this.items.set(this.loadByKey(GUEST_FAV_KEY));
        return;
      }

      const userItems = this.loadByKey(this.userKey(user.id));
      const guestItems = this.loadByKey(GUEST_FAV_KEY);

      if (guestItems.length > 0) {
        const merged = [...userItems];
        for (const item of guestItems) {
          if (!merged.some((g) => g.id === item.id)) {
            merged.push(item);
          }
        }
        localStorage.removeItem(GUEST_FAV_KEY);
        localStorage.setItem(this.userKey(user.id), JSON.stringify(merged));
        this.items.set(merged);
      } else {
        this.items.set(userItems);
      }
    });
  }

  private userKey(userId: string): string {
    return `cplay_fav_${userId}`;
  }

  private currentKey(): string {
    const user = this.userService.userSignal();
    return user ? this.userKey(user.id) : GUEST_FAV_KEY;
  }

  private loadByKey(key: string): Game[] {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as Game[]) : [];
    } catch {
      return [];
    }
  }

  private save(items: Game[]): void {
    localStorage.setItem(this.currentKey(), JSON.stringify(items));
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
