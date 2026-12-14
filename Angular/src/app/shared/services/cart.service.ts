import { computed, effect, inject, Service, signal } from '@angular/core';
import { Game } from '../interfaces/interfaces';
import { UserService } from './user.service';

@Service()
export class CartService {
  private userService = inject(UserService);

  public readonly items = signal<Game[]>([]);
  public readonly cartCount = computed(() => this.items().length);
  public readonly totalPrice = computed(() =>
    this.items().reduce((sum, item) => sum + item.price, 0),
  );

  constructor() {
    effect(() => {
      const user = this.userService.userSignal();
      this.items.set(user ? this.load(user.id) : []);
    });
  }

  private storageKey(userId: string): string {
    return `cplay_cart_${userId}`;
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

  public isInCart(gameId: string): boolean {
    return this.items().some((item) => item.id === gameId);
  }

  public addToCart(game: Game): void {
    if (this.isInCart(game.id)) {
      return;
    }
    const updated = [...this.items(), game];
    this.items.set(updated);
    this.save(updated);
  }

  public removeFromCart(gameId: string): void {
    const updated = this.items().filter((item) => item.id !== gameId);
    this.items.set(updated);
    this.save(updated);
  }

  public clearCart(): void {
    this.items.set([]);
    this.save([]);
  }
}
