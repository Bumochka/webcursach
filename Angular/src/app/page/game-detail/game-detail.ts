import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Game } from '../../shared/interfaces/interfaces';
import { CartService } from '../../shared/services/cart.service';
import { FavoritesService } from '../../shared/services/favorites.service';
import { GamesService } from '../../shared/services/games.service';

@Component({
  selector: 'app-game-detail',
  imports: [RouterLink, CurrencyPipe, DecimalPipe],
  templateUrl: './game-detail.html',
  styleUrl: './game-detail.css',
})
export class GameDetail implements OnInit {
  private route = inject(ActivatedRoute);
  public gamesService = inject(GamesService);
  public cartService = inject(CartService);
  public favoritesService = inject(FavoritesService);

  public game = signal<Game | null>(null);
  public loading = signal(true);
  public error = signal('');

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (!id) {
        this.error.set('Игра не найдена');
        this.loading.set(false);
        return;
      }

      this.loading.set(true);
      this.error.set('');

      this.gamesService.getGameById(id).subscribe({
        next: (data) => {
          this.game.set(data);
          this.loading.set(false);
        },
        error: () => {
          this.error.set('Не удалось загрузить страницу игры');
          this.loading.set(false);
        },
      });
    });
  }

  public addToCart(): void {
    const item = this.game();
    if (item) {
      this.cartService.addToCart(item);
    }
  }

  public toggleFavorite(): void {
    const item = this.game();
    if (item) {
      this.favoritesService.toggleFavorite(item);
    }
  }
}
