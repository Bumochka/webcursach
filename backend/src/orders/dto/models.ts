import type { OrderItemDbRecord } from '../../shared/database/models';

export interface CreateOrderRequest {
  userId: string;
  username: string;
  email: string;
  paymentMethod: string;
  items: OrderItemDbRecord[];
  total: number;
}
