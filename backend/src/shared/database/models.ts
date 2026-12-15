export type GameGenre = 'sim' | 'adventure' | 'puzzle';

export interface GameRequirements {
  os: string;
  cpu: string;
  ram: string;
  disk: string;
}

export interface GameDbRecord {
  id: string;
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

export interface UserDbRecord {
  id: string;
  username: string;
  email: string;
  password: string;
  role?: 'admin' | 'user';
}

export interface OrderItemDbRecord {
  id: string;
  title: string;
  price: number;
}

export interface OrderDbRecord {
  id: string;
  userId: string;
  username: string;
  email: string;
  paymentMethod: string;
  items: OrderItemDbRecord[];
  total: number;
  createdAt: string;
}
