import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { GameDbRecord, OrderDbRecord, UserDbRecord } from './models';

@Injectable()
export class DatabaseService {
  private readonly jsonServerIP = 'http://127.0.0.1:3001';

  public async createUser(user: UserDbRecord): Promise<UserDbRecord> {
    const response = await fetch(`${this.jsonServerIP}/users`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(user),
    });

    if (!response.ok) {
      throw new InternalServerErrorException(`Ошибка базы данных: ${response.status}`);
    }

    return (await response.json()) as UserDbRecord;
  }

  public async getUserByUid(uid: string): Promise<UserDbRecord | null> {
    const response = await fetch(`${this.jsonServerIP}/users?id=${encodeURIComponent(uid)}`);

    if (!response.ok) {
      throw new InternalServerErrorException(`Ошибка базы данных: ${response.status}`);
    }
    const users = (await response.json()) as UserDbRecord[];

    return users.length > 0 ? users[0] : null;
  }

  public async getUserByEmail(email: string): Promise<UserDbRecord | null> {
    const response = await fetch(`${this.jsonServerIP}/users?email=${encodeURIComponent(email)}`);

    if (!response.ok) {
      throw new InternalServerErrorException(`Ошибка базы данных: ${response.status}`);
    }
    const users = (await response.json()) as UserDbRecord[];

    return users.length > 0 ? users[0] : null;
  }

  public async getGames(): Promise<GameDbRecord[]> {
    const response = await fetch(`${this.jsonServerIP}/games`);

    if (!response.ok) {
      throw new InternalServerErrorException(`Ошибка базы данных: ${response.status}`);
    }

    return (await response.json()) as GameDbRecord[];
  }

  public async getGameById(id: string): Promise<GameDbRecord | null> {
    const response = await fetch(`${this.jsonServerIP}/games/${encodeURIComponent(id)}`);

    if (response.status === 404) {
      return null;
    }
    if (!response.ok) {
      throw new InternalServerErrorException(`Ошибка базы данных: ${response.status}`);
    }

    return (await response.json()) as GameDbRecord;
  }

  public async createGame(game: GameDbRecord): Promise<GameDbRecord> {
    const response = await fetch(`${this.jsonServerIP}/games`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(game),
    });

    if (!response.ok) {
      throw new InternalServerErrorException(`Ошибка базы данных: ${response.status}`);
    }

    return (await response.json()) as GameDbRecord;
  }

  public async updateGame(id: string, game: Partial<GameDbRecord>): Promise<GameDbRecord> {
    const existing = await this.getGameById(id);
    if (!existing) {
      throw new NotFoundException('Игра не найдена');
    }

    const updatedGame: GameDbRecord = {
      ...existing,
      ...game,
      id: existing.id,
    };

    const response = await fetch(`${this.jsonServerIP}/games/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updatedGame),
    });

    if (!response.ok) {
      throw new InternalServerErrorException(`Ошибка базы данных: ${response.status}`);
    }

    return (await response.json()) as GameDbRecord;
  }

  public async deleteGame(id: string): Promise<{ message: string; id: string }> {
    const response = await fetch(`${this.jsonServerIP}/games/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });

    if (response.status === 404) {
      throw new NotFoundException('Игра не найдена');
    }
    if (!response.ok) {
      throw new InternalServerErrorException(`Ошибка базы данных: ${response.status}`);
    }

    return { message: 'deleted', id };
  }

  public async getCart(userId: string): Promise<GameDbRecord[]> {
    const res = await fetch(`${this.jsonServerIP}/carts/${encodeURIComponent(userId)}`)
    if (res.status === 404) {
      return [];
    }
    const data = (await res.json() as {id: string; items: GameDbRecord[]});
    return data.items ?? [];
  }

  public async saveCart(userId: string, items: GameDbRecord[]): Promise<GameDbRecord[]> {
    const body = JSON.stringify({ id: userId, items });
    const headers = {'Content-Type': 'application/json'};

    let res = await fetch(`${this.jsonServerIP}/carts/${encodeURIComponent(userId)}`, {
      method: 'PUT',
      headers,
      body,
    });

    if (res.status === 404) {
      res=await fetch(`${this.jsonServerIP}/carts`, {
        method: 'POST',
        headers,
        body,
      });
    }
    return items;
  }

  public async getOrders(): Promise<OrderDbRecord[]> {
    const response = await fetch(`${this.jsonServerIP}/orders`);

    if (!response.ok) {
      throw new InternalServerErrorException(`Ошибка базы данных: ${response.status}`);
    }

    return (await response.json()) as OrderDbRecord[];
  }

  public async createOrder(order: OrderDbRecord): Promise<OrderDbRecord> {
    const response = await fetch(`${this.jsonServerIP}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(order),
    });

    if (!response.ok) {
      throw new InternalServerErrorException(`Ошибка базы данных: ${response.status}`);
    }

    return (await response.json()) as OrderDbRecord;
  }
}
