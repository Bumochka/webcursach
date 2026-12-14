import type { GameGenre, GameRequirements } from '../../shared/database/models';

export interface CreateGameRequest {
  title: string;
  genre: GameGenre;
  genreLabel?: string;
  price: number;
  oldPrice?: number;
  discount?: number;
  image: string;
  isHit?: boolean;
  rating?: number;
  reviewsCount?: number;
  ageRating?: string;
  mode?: string;
  shortDesc: string;
  description: string;
  features?: string[];
  screenshots?: string[];
  requirements?: GameRequirements;
}

export type UpdateGameRequest = Partial<CreateGameRequest>;
