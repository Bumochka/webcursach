import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../shared/database/database.service';
import type { OrderDbRecord } from '../shared/database/models';
import type { CreateOrderRequest } from './dto/models';

@Injectable()
export class OrdersService {
  constructor(private readonly databaseService: DatabaseService) {}

  async getAll(): Promise<OrderDbRecord[]> {
    const orders = await this.databaseService.getOrders();
    return orders.reverse();
  }

  async create(body: CreateOrderRequest): Promise<OrderDbRecord> {
    const newOrder: OrderDbRecord = {
      id: crypto.randomUUID(),
      userId: body.userId,
      username: body.username,
      email: body.email,
      paymentMethod: body.paymentMethod || 'Банковская карта',
      items: body.items,
      total: Number(body.total),
      createdAt: new Date().toISOString(),
    };
    return this.databaseService.createOrder(newOrder);
  }
}
