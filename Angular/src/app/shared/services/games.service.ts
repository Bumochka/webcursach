import { HttpErrorResponse } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { Game, GameGenre, NewGame } from '../interfaces/interfaces';
import { HTTPService } from './http.service';

const GENRE_LABELS: Record<GameGenre, string> = {
  sim: 'Симулятор',
  adventure: 'Приключение',
  puzzle: 'Головоломка',
};

@Service()
export class GamesService {
  private httpService = inject(HTTPService);

  public readonly games = signal<Game[]>([]);
  public readonly loading = signal(false);
  public readonly error = signal('');

  public formatServerError(err: unknown, actionText: string): string {
    if (err instanceof HttpErrorResponse) {
      if (err.status === 0) {
        return `${actionText}: нет связи с backend (порт 3000). Проверьте, запущен ли сервер.`;
      }
      if (err.status >= 500) {
        return `${actionText}: ошибка базы данных. Проверьте, запущен ли json-server (порт 3001).`;
      }
      if (err.error?.message) {
        return `${actionText}: ${err.error.message}`;
      }
    }
    return `${actionText}: не удалось выполнить запрос к серверу.`;
  }

  public loadGames(): void {
    this.loading.set(true);
    this.error.set('');

    this.httpService.getGames().subscribe({
      next: (games) => {
        this.games.set(games);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(this.formatServerError(err, 'Не удалось загрузить игры'));
        this.loading.set(false);
      },
    });
  }

  public getGameById(id: string): Observable<Game> {
    return this.httpService.getGameById(id);
  }

  public createGame(game: NewGame): Observable<Game> {
    return this.httpService.createGame(game).pipe(
      tap((created) => {
        this.games.update((list) => [...list, created]);
      }),
    );
  }

  public updateGame(id: string, game: Partial<NewGame>): Observable<Game> {
    return this.httpService.updateGame(id, game).pipe(
      tap((updated) => {
        this.games.update((list) => list.map((item) => (item.id === id ? updated : item)));
      }),
    );
  }

  public deleteGame(id: string): Observable<{ message: string; id: string }> {
    return this.httpService.deleteGame(id).pipe(
      tap(() => {
        this.games.update((list) => list.filter((item) => item.id !== id));
      }),
    );
  }

  public getGenreLabel(genre: GameGenre, fallback?: string): string {
    return fallback || GENRE_LABELS[genre] || 'Игра';
  }
}
