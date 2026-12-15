import { CurrencyPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { DropdownDirective } from '../../directives/dropdown.directive';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { FavoritesService } from '../../services/favorites.service';
import { HTTPService } from '../../services/http.service';
import { UserService } from '../../services/user.service';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive, DropdownDirective, CurrencyPipe, FormsModule],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {
  public authService = inject(AuthService);
  private userService = inject(UserService);
  private httpService = inject(HTTPService);
  public cartService = inject(CartService);
  public favoritesService = inject(FavoritesService);

  public user = this.userService.userSignal;
  public activeModal = signal<'cart' | 'favorites' | null>(null);
  public checkoutStep = signal(false);
  public orderMessage = signal('');
  public orderError = signal('');
  public authWarning = signal(false);
  public ordering = signal(false);

  public paymentMethod = 'Банковская карта';
  public deliveryEmail = '';
  public cardNumber = '';
  public cardExpiry = '';
  public cardCvc = '';
  public sbpPhone = '';
  public yoomoneyWallet = '';

  public openModal(modal: 'cart' | 'favorites'): void {
    this.orderMessage.set('');
    this.orderError.set('');
    this.authWarning.set(false);
    this.checkoutStep.set(false);
    this.activeModal.set(modal);
  }

  public closeModal(): void {
    this.activeModal.set(null);
    this.checkoutStep.set(false);
    this.orderMessage.set('');
    this.orderError.set('');
    this.authWarning.set(false);
  }

  public startCheckout(): void {
    const currentUser = this.user();
    if (!currentUser) {
      this.authWarning.set(true);
      return;
    }

    this.authWarning.set(false);
    this.orderError.set('');
    this.deliveryEmail = currentUser.email;
    this.paymentMethod = 'Банковская карта';
    this.cardNumber = '';
    this.cardExpiry = '';
    this.cardCvc = '';
    this.sbpPhone = '';
    this.yoomoneyWallet = '';
    this.checkoutStep.set(true);
  }

  public backToCart(): void {
    this.checkoutStep.set(false);
    this.orderError.set('');
  }

  public submitPayment(payForm: NgForm): void {
    const currentUser = this.user();
    if (!currentUser || payForm.invalid) {
      return;
    }

    this.orderError.set('');
    this.ordering.set(true);

    const paidGamesCount = this.cartService.cartCount();
    const chosenMethod = this.paymentMethod;
    const chosenEmail = this.deliveryEmail.trim();

    this.httpService
      .createOrder({
        userId: currentUser.id,
        username: currentUser.username,
        email: chosenEmail,
        paymentMethod: chosenMethod,
        items: this.cartService.items().map((item) => ({
          id: item.id,
          title: item.title,
          price: item.price,
        })),
        total: this.cartService.totalPrice(),
      })
      .subscribe({
        next: () => {
          this.ordering.set(false);
          this.checkoutStep.set(false);
          this.cartService.clearCart();
          this.orderMessage.set(
            `Оплата прошла успешно! Способ: ${chosenMethod}. Ключи (${paidGamesCount} шт.) отправлены на ${chosenEmail}.`,
          );
        },
        error: () => {
          this.ordering.set(false);
          this.orderError.set('Не удалось провести оплату. Проверьте, запущен ли backend.');
        },
      });
  }

  public logout(): void {
    this.closeModal();
    this.authService.logout();
  }
}
