import {
  Body,
  Controller,
  Cookies,
  Get,
  Headers,
  NotFoundException, Param,
  Post, Put,
  Query,
  Res,
} from '@nestjs/common';
import type { Response } from 'express';
import { DatabaseService } from '../shared/database/database.service';
import type { GameDbRecord, UserDbRecord } from '../shared/database/models';
import type { CreateUserRequest, LoginRequest } from './dto/models';
import { SESSION_COOKIE, UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly usersService: UsersService,
  ) {}

  @Get('me')
  async getMe(
    @Cookies(SESSION_COOKIE) cookieToken?: string,
    @Headers('authorization') authorization?: string,
  ) {
    const userId = this.usersService.requireUserId(cookieToken, authorization);
    const user = await this.databaseService.getUserByUid(userId);

    if (!user) {
      throw new NotFoundException('Пользователь не найден');
    }

    const { password: _password, ...safeUser } = user;
    return {
      status: 200,
      message: 'success',
      user: safeUser,
    };
  }

  @Get('check-email')
  async checkEmail(@Query('email') email: string) {
    if (!email) {
      return { exists: false };
    }
    const existingUser = await this.databaseService.getUserByEmail(email);
    return { exists: Boolean(existingUser) };
  }

  @Post()
  async createUser(
    @Body() requestData: CreateUserRequest,
    @Res({ passthrough: true }) response: Response,
  ) {
    const existingUser = await this.databaseService.getUserByEmail(
      requestData.email,
    );
    if (existingUser) {
      return {
        status: 400,
        message: 'Такой пользователь уже существует',
      };
    }

    const user: UserDbRecord = {
      id: crypto.randomUUID(),
      username: requestData.name,
      password: requestData.password,
      email: requestData.email,
      role: 'user',
    };

    await this.databaseService.createUser(user);
    this.usersService.startSession(user.id, response);

    return {
      status: 200,
      message: 'success',
      uid: user.id,
      name: user.username,
      email: user.email,
      role: user.role,
    };
  }

  @Post('login')
  async login(
    @Body() body: LoginRequest,
    @Res({ passthrough: true }) response: Response,
  ) {
    const user = await this.databaseService.getUserByEmail(body.email);

    if (!user) {
      return {
        status: 404,
        message: 'Такого пользователя не существует',
      };
    }

    if (user.password !== body.password) {
      return {
        status: 401,
        message: 'Пароль неверный',
      };
    }

    this.usersService.startSession(user.id, response);

    return {
      status: 200,
      message: 'success',
      uid: user.id,
      name: user.username,
      email: user.email,
      role: user.role ?? 'user',
    };
  }
  @Get(':id/cart')
  getCart(@Param('id') id: string) {
    return this.databaseService.getCart(id);
  }
  @Put(':id/cart')
  saveCart(
    @Param('id') id: string, @Body() body: { items: GameDbRecord[] }) {
    return this.databaseService.saveCart(id, body.items ?? []);
  }
}
