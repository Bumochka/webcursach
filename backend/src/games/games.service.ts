import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../shared/database/database.service';
import type { GameDbRecord, GameGenre } from '../shared/database/models';
import type { CreateGameRequest, UpdateGameRequest } from './dto/models';

const GENRE_LABELS: Record<GameGenre, string> = {
  sim: 'Симулятор',
  adventure: 'Приключение',
  puzzle: 'Головоломка',
};

@Injectable()
export class GamesService {
  constructor(private readonly databaseService: DatabaseService) {}

  async getAll(): Promise<GameDbRecord[]> {
    return this.databaseService.getGames();
  }

  async getById(id: string): Promise<GameDbRecord> {
    const game = await this.databaseService.getGameById(id);
    if (!game) {
      throw new NotFoundException('Игра не найдена');
    }
    return game;
  }

  async create(body: CreateGameRequest): Promise<GameDbRecord> {
    const newGame: GameDbRecord = {
      ...body,
      id: crypto.randomUUID(),
      price: Number(body.price),
      genreLabel: body.genreLabel || GENRE_LABELS[body.genre] || 'Игра',
      rating: body.rating ?? 4.8,
      reviewsCount: body.reviewsCount ?? 100,
      ageRating: body.ageRating || '12+',
      mode: body.mode || 'Одиночная',
    };
    return this.databaseService.createGame(newGame);
  }

  async update(id: string, body: UpdateGameRequest): Promise<GameDbRecord> {
    const patch: Partial<GameDbRecord> = { ...body };
    if (body.price !== undefined) {
      patch.price = Number(body.price);
    }
    if (body.genre && !body.genreLabel) {
      patch.genreLabel = GENRE_LABELS[body.genre];
    }
    return this.databaseService.updateGame(id, patch);
  }

  async remove(id: string): Promise<{ message: string; id: string }> {
    return this.databaseService.deleteGame(id);
  }
}
