import { Body, Controller, Get, Post } from '@nestjs/common';
import type { CreateOrderRequest } from './dto/models';
import { OrdersService } from './orders.service';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get()
  getAll() {
    return this.ordersService.getAll();
  }

  @Post()
  create(@Body() body: CreateOrderRequest) {
    return this.ordersService.create(body);
  }
}
