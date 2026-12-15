import { computed, effect, inject, Service, signal } from '@angular/core';
import { Game } from '../interfaces/interfaces';
import { HTTPService } from './http.service';
import { UserService } from './user.service';

@Service()
export class CartService {
  private userService = inject(UserService);
  private httpService = inject(HTTPService);

  public readonly items = signal<Game[]>([]);
  public readonly cartCount = computed(() => this.items().length);
  public readonly totalPrice = computed(() =>
    this.items().reduce((sum, item) => sum + item.price, 0),
  );

  constructor() {
    effect(() => {
      const user = this.userService.userSignal();
      if (!user) {
        this.items.set([]);
        return;
      }
      this.httpService.getCart(user.id).subscribe({
        next: (games) => this.items.set(games),
        error: () => this.items.set([]),
      });
    });
  }

  private save(items: Game[]): void {
    const user = this.userService.userSignal();
    if (user) {
      this.httpService.saveCart(user.id, items).subscribe();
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
