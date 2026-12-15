import { inject, Service } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthResponse, AuthUser, Game, NewGame, NewOrder, NewUser, Order } from '../interfaces/interfaces';

@Service()
export class HTTPService {
  private http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  public authUser(authUser: AuthUser): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/users/login`, authUser, {
      withCredentials: true,
    });
  }

  public addAccount(newUser: NewUser): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/users`, newUser, {
      withCredentials: true,
    });
  }

  public getUserData(): Observable<AuthResponse> {
    return this.http.get<AuthResponse>(`${this.apiUrl}/users/me`, {
      withCredentials: true,
    });
  }

  public checkEmail(email: string): Observable<{ exists: boolean }> {
    return this.http.get<{ exists: boolean }>(
      `${this.apiUrl}/users/check-email?email=${encodeURIComponent(email)}`,
    );
  }

  public getGames(): Observable<Game[]> {
    return this.http.get<Game[]>(`${this.apiUrl}/games`);
  }

  public getGameById(id: string): Observable<Game> {
    return this.http.get<Game>(`${this.apiUrl}/games/${encodeURIComponent(id)}`);
  }

  public createGame(game: NewGame): Observable<Game> {
    return this.http.post<Game>(`${this.apiUrl}/games`, game);
  }

  public updateGame(id: string, game: Partial<NewGame>): Observable<Game> {
    return this.http.put<Game>(`${this.apiUrl}/games/${encodeURIComponent(id)}`, game);
  }

  public getCart(userId: string): Observable<Game[]> {
    return this.http.get<Game[]>(`${this.apiUrl}/users/${encodeURIComponent(userId)}/cart`);
  }

  public saveCart(userId: string, items: Game[]): Observable<Game[]> {
    return this.http.put<Game[]>(`${this.apiUrl}/users/${encodeURIComponent(userId)}/cart`, {
      items,
    });
  }

  public deleteGame(id: string): Observable<{ message: string; id: string }> {
    return this.http.delete<{ message: string; id: string }>(
      `${this.apiUrl}/games/${encodeURIComponent(id)}`,
    );
  }

  public getOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.apiUrl}/orders`);
  }

  public createOrder(order: NewOrder): Observable<Order> {
    return this.http.post<Order>(`${this.apiUrl}/orders`, order);
  }
}
