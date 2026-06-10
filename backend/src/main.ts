import { Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: false });
  const config = app.get(ConfigService);

  app.enableCors({ origin: '*' });

  // Validação de entrada nos DTOs (class-validator).
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  // Formato de erro padronizado.
  app.useGlobalFilters(new HttpExceptionFilter());

  const port = config.get<number>('port', { infer: true }) ?? 3001;
  await app.listen(port);
  Logger.log(`PriceCheck API listening on port ${port}`, 'Bootstrap');
}

void bootstrap();
