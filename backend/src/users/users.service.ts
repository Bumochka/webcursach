import { Injectable, UnauthorizedException } from '@nestjs/common';
import { randomBytes } from 'node:crypto';
import { JwtService } from '@nestjs/jwt';
import type { Response } from 'express';

export const SESSION_COOKIE = 'access_token';
const SESSION_DURATION_SECONDS = 60 * 60;

@Injectable()
export class UsersService {
  private readonly jwtService: JwtService;

  constructor() {
    const secret = process.env.JWT_SECRET;

    if (process.env.NODE_ENV === 'production' && !secret) {
      throw new Error('Для запуска задайте JWT_SECRET');
    }
    this.jwtService = new JwtService({
      secret: secret || randomBytes(32).toString('hex'),
      signOptions: {
        algorithm: 'HS256',
        expiresIn: SESSION_DURATION_SECONDS,
      },
    });
  }

  startSession(userId: string, response: Response) {
    const token = this.jwtService.sign({ id: userId });

    response.cookie(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: SESSION_DURATION_SECONDS * 1000,
    });
  }

  requireUserId(cookieToken?: string, authorization?: string): string {
    const token = authorization?.startsWith('Bearer ')
      ? authorization.slice(7)
      : cookieToken;

    if (!token) {
      throw new UnauthorizedException('Войдите в аккаунт');
    }

    let payload: { id?: unknown };

    try {
      payload = this.jwtService.verify<{ id?: unknown }>(token, {
        algorithms: ['HS256'],
      });
    } catch {
      throw new UnauthorizedException('Токен неверный или просрочен');
    }

    if (typeof payload?.id !== 'string' || !payload.id) {
      throw new UnauthorizedException('Некорректный токен');
    }

    return payload.id;
  }
}
