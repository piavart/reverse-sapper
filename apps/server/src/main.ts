import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { API_BASE_PATH } from '@reverse-sapper/shared';
import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix(API_BASE_PATH.replace(/^\//, ''));
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  const port = Number(process.env.PORT ?? 3300);
  await app.listen(port);

  console.log(
    `Reverse Sapper server is running at http://localhost:${port}${API_BASE_PATH}`,
  );
}

void bootstrap();
