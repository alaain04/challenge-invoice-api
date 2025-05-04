import { exceptionFactory } from '@libs/api-utils/validation/exception.factory';
import { Logger, ValidationPipe, VersioningType } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { logger } from '@shared/logger';
import { appConfig } from 'src/app.config';
import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger,
  });

  app.setGlobalPrefix('api');
  app.enableVersioning({ type: VersioningType.URI });

  const config = new DocumentBuilder()
    .setTitle('Invoices API')
    .setDescription('API for Managing Invoices API')
    .setVersion('1.0');

  const document = SwaggerModule.createDocument(app, config.build());
  SwaggerModule.setup('api-docs', app, document, {
    jsonDocumentUrl: '/api-docs/json',
    customSiteTitle: 'Invoices API',
  });

  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, transform: true, exceptionFactory }),
  );

  const port = appConfig().server.port;
  await app.listen(port);
}

bootstrap().catch((error) => {
  Logger.error(error);
});
