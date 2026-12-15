import { NestFactory } from '@nestjs/core';
import * as express from 'express';
import { join } from 'path';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: 'http://localhost:4200',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    allowedHeaders: 'Content-Type, Accept, Authorization',
    credentials: true,
  });

  const frontendPath = join(
    __dirname,
    '..',
    '..',
    'Angular',
    'dist',
    'Angular',
    'browser',
  );

  app.use(express.static(frontendPath));
  app.use(
    (
      req: express.Request,
      res: express.Response,
      next: express.NextFunction,
    ) => {
      if (
        req.method === 'GET' &&
        !req.path.startsWith('/games') &&
        !req.path.startsWith('/users') &&
        !req.path.startsWith('/orders') &&
        !req.path.includes('.')
      ) {
        return res.sendFile(join(frontendPath, 'index.html'));
      }
      next();
    },
  );

  await app.listen(process.env.PORT ?? 3000, '0.0.0.0');
}
void bootstrap();
