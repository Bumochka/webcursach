import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Game, GameGenre, NewGame, Order } from '../../shared/interfaces/interfaces';
import { GamesService } from '../../shared/services/games.service';
import { HTTPService } from '../../shared/services/http.service';

interface GameFormModel {
  title: string;
  genre: GameGenre;
  price: number;
  image: string;
  ageRating: string;
  shortDesc: string;
  description: string;
  featuresText: string;
  screenshotsText: string;
  reqOs: string;
  reqCpu: string;
  reqRam: string;
  reqDisk: string;
  isHit: boolean;
}

function createEmptyFormModel(): GameFormModel {
  return {
    title: '',
    genre: 'sim',
    price: 399,
    image: '/images/stardew.jpg',
    ageRating: '12+',
    shortDesc: '',
    description: '',
    featuresText: '',
    screenshotsText: '/images/shot1.jpg\n/images/shot2.jpg\n/images/shot3.jpg',
    reqOs: 'Windows 10',
    reqCpu: '2 ГГц, два ядра',
    reqRam: '4 ГБ',
    reqDisk: '2 ГБ',
    isHit: false,
  };
}

@Component({
  selector: 'app-manage',
  imports: [FormsModule, RouterLink, CurrencyPipe, DatePipe],
  templateUrl: './manage.html',
  styleUrl: './manage.css',
})
export class Manage implements OnInit {
  public gamesService = inject(GamesService);
  private httpService = inject(HTTPService);

  public activeTab = signal<'games' | 'orders'>('games');
  public formModel: GameFormModel = createEmptyFormModel();
  public editingId = signal<string | null>(null);
  public actionError = signal('');
  public successMessage = signal('');
  public saving = signal(false);

  public orders = signal<Order[]>([]);
  public ordersLoading = signal(false);
  public ordersError = signal('');

  ngOnInit(): void {
    this.gamesService.loadGames();
    this.loadOrders();
  }

  public setTab(tab: 'games' | 'orders'): void {
    this.activeTab.set(tab);
    if (tab === 'orders') {
      this.loadOrders();
    }
  }

  public loadOrders(): void {
    this.ordersLoading.set(true);
    this.ordersError.set('');

    this.httpService.getOrders().subscribe({
      next: (data) => {
        this.orders.set(data);
        this.ordersLoading.set(false);
      },
      error: (err) => {
        this.ordersError.set(
          this.gamesService.formatServerError(err, 'Не удалось загрузить заказы'),
        );
        this.ordersLoading.set(false);
      },
    });
  }

  public onSubmit(gameForm: NgForm): void {
    this.actionError.set('');
    this.successMessage.set('');

    if (gameForm.invalid) {
      return;
    }

    const features = this.formModel.featuresText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const screenshots = this.formModel.screenshotsText
      .split(/[\n,]/)
      .map((line) => line.trim())
      .filter(Boolean);

    const hasRequirements =
      this.formModel.reqOs.trim() ||
      this.formModel.reqCpu.trim() ||
      this.formModel.reqRam.trim() ||
      this.formModel.reqDisk.trim();

    const payload: NewGame = {
      title: this.formModel.title.trim(),
      genre: this.formModel.genre,
      price: Number(this.formModel.price),
      image: this.formModel.image.trim(),
      ageRating: this.formModel.ageRating.trim() || '12+',
      shortDesc: this.formModel.shortDesc.trim(),
      description: this.formModel.description.trim(),
      features,
      screenshots,
      requirements: hasRequirements
        ? {
            os: this.formModel.reqOs.trim(),
            cpu: this.formModel.reqCpu.trim(),
            ram: this.formModel.reqRam.trim(),
            disk: this.formModel.reqDisk.trim(),
          }
        : undefined,
      isHit: this.formModel.isHit,
    };

    const currentId = this.editingId();
    this.saving.set(true);

    if (currentId) {
      this.gamesService.updateGame(currentId, payload).subscribe({
        next: () => {
          this.saving.set(false);
          this.cancelEdit(gameForm);
          this.successMessage.set('Изменения сохранены!');
        },
        error: (err) => {
          this.saving.set(false);
          this.actionError.set(
            this.gamesService.formatServerError(err, 'Не удалось обновить игру'),
          );
        },
      });
    } else {
      this.gamesService.createGame(payload).subscribe({
        next: () => {
          this.saving.set(false);
          gameForm.resetForm(createEmptyFormModel());
          this.successMessage.set('Игра добавлена в каталог!');
        },
        error: (err) => {
          this.saving.set(false);
          this.actionError.set(
            this.gamesService.formatServerError(err, 'Не удалось добавить игру'),
          );
        },
      });
    }
  }

  public startEdit(game: Game): void {
    this.actionError.set('');
    this.successMessage.set('');
    this.editingId.set(game.id);
    this.formModel = {
      title: game.title,
      genre: game.genre,
      price: game.price,
      image: game.image,
      ageRating: game.ageRating || '12+',
      shortDesc: game.shortDesc,
      description: game.description,
      featuresText: (game.features ?? []).join('\n'),
      screenshotsText: (game.screenshots ?? []).join('\n'),
      reqOs: game.requirements?.os ?? '',
      reqCpu: game.requirements?.cpu ?? '',
      reqRam: game.requirements?.ram ?? '',
      reqDisk: game.requirements?.disk ?? '',
      isHit: Boolean(game.isHit),
    };
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  public cancelEdit(gameForm: NgForm): void {
    this.editingId.set(null);
    gameForm.resetForm(createEmptyFormModel());
  }

  public deleteGame(game: Game, gameForm: NgForm): void {
    this.actionError.set('');
    this.successMessage.set('');

    this.gamesService.deleteGame(game.id).subscribe({
      next: () => {
        if (this.editingId() === game.id) {
          this.cancelEdit(gameForm);
        }
        this.successMessage.set(`Игра «${game.title}» удалена.`);
      },
      error: (err) => {
        this.actionError.set(
          this.gamesService.formatServerError(err, 'Не удалось удалить игру'),
        );
      },
    });
  }
}
