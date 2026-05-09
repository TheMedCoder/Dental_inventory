import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import * as session from 'express-session';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,            // strip properties not in the DTO
      forbidNonWhitelisted: true, // reject requests with unknown properties
      transform: true,            // auto-convert payloads to DTO classes
    }),
  );
  
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
