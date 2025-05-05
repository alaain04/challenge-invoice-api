import { CreateInvoiceUseCase } from '@api/invoice/application/create-invoice.use-case';
import { GetInvoicesUseCase } from '@api/invoice/application/get-invoices.use-case';
import { SendInvoiceUseCase } from '@api/invoice/application/send-invoice.use-case';
import { UpsertOrderLogUseCase } from '@api/invoice/application/upsert-order-log.use-case';
import { FILE_SERVICE } from '@api/invoice/domain/interfaces/file.service';
import { INVOICE_SERVICE } from '@api/invoice/domain/interfaces/invoice.interface';
import { ORDER_LOG_SERVICE } from '@api/invoice/domain/interfaces/order.interface';
import { InvoiceController } from '@api/invoice/infrastructure/http/invoice.controller';
import { InvoiceMongoDbService } from '@api/invoice/infrastructure/mongodb/adapters/invoice.mongodb.service';
import { OrderLogMongoDbService } from '@api/invoice/infrastructure/mongodb/adapters/order-log.mongodb.service';
import { MongoDbModule } from '@api/invoice/infrastructure/mongodb/mongodb.module';
import { OrderConsumer } from '@api/invoice/infrastructure/sqs/order.consumer.sqs';
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { S3Module } from '@shared/aws/s3/s3.module';
import { S3Service } from '@shared/aws/s3/s3.service';
import { SqsModule } from '@shared/aws/sqs';
import { GetHealthUseCase } from './health/application/get-health.use-case';
import { HEALTH_SERVICE } from './health/domain/interfaces/health.interface';
import { HealthMockService } from './health/infrastructure/adapters/health.mock.service';
import { HealthController } from './health/infrastructure/health.controller';

@Module({
  imports: [
    MongooseModule.forRootAsync({
      useFactory: (config: ConfigService) => ({
        uri: config.get('db.uri'),
      }),
      inject: [ConfigService],
    }),
    MongoDbModule.forRootAsync(),
    SqsModule.forRootAsync({
      useFactory: (config: ConfigService) => ({
        region: config.get('aws.region'),
        awsEndpoint: config.get('aws.endpoint'),
      }),
    }),
    S3Module.forRootAsync({
      useFactory: (config: ConfigService) => ({
        region: config.get('aws.region'),
        awsEndpoint: config.get('aws.endpoint'),
      }),
    }),
  ],
  controllers: [HealthController, InvoiceController],
  providers: [
    GetHealthUseCase,
    GetInvoicesUseCase,
    CreateInvoiceUseCase,
    UpsertOrderLogUseCase,
    SendInvoiceUseCase,
    OrderConsumer,
    {
      provide: ORDER_LOG_SERVICE,
      useClass: OrderLogMongoDbService
    },
    {
      provide: HEALTH_SERVICE,
      useClass: HealthMockService,
    },
    {
      provide: INVOICE_SERVICE,
      useClass: InvoiceMongoDbService,
    },
    {
      provide: FILE_SERVICE,
      useClass: S3Service
    }
  ],
})
export class ApiModule { }
