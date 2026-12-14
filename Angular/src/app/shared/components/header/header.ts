import { CurrencyPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { DropdownDirective } from '../../directives/dropdown.directive';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { FavoritesService } from '../../services/favorites.service';
import { UserService } from '../../services/user.service';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive, DropdownDirective, CurrencyPipe],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {
  public authService = inject(AuthService);
  private userService = inject(UserService);
  public cartService = inject(CartService);
  public favoritesService = inject(FavoritesService);

  public user = this.userService.userSignal;
  public activeModal = signal<'cart' | 'favorites' | null>(null);
  public orderMessage = signal('');

  public openModal(modal: 'cart' | 'favorites'): void {
    this.orderMessage.set('');
    this.activeModal.set(modal);
  }

  public closeModal(): void {
    this.activeModal.set(null);
    this.orderMessage.set('');
  }

  public checkout(): void {
    this.cartService.clearCart();
    this.orderMessage.set('Заказ оформлен! Ключи отправлены на почту.');
  }

  public logout(): void {
    this.closeModal();
    this.authService.logout();
  }
}
