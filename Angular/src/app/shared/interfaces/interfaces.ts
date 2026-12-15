export type GameGenre = 'sim' | 'adventure' | 'puzzle';

export interface GameRequirements {
  os: string;
  cpu: string;
  ram: string;
  disk: string;
}

export interface Game {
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

export type NewGame = Omit<Game, 'id'>;

export interface User {
  id: string;
  username: string;
  email: string;
  role?: 'admin' | 'user';
}

export interface NewUser {
  name: string;
  email: string;
  password: string;
}

export interface AuthUser {
  email: string;
  password: string;
}

export interface AuthResponse {
  status: number;
  message: string;
  uid?: string;
  name?: string;
  email?: string;
  role?: 'admin' | 'user';
  user?: User;
}

export interface OrderItem {
  id: string;
  title: string;
  price: number;
}

export interface Order {
  id: string;
  userId: string;
  username: string;
  email: string;
  paymentMethod: string;
  items: OrderItem[];
  total: number;
  createdAt: string;
}

export type NewOrder = Omit<Order, 'id' | 'createdAt'>;
