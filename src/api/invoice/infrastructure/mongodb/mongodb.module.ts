import { InvoiceMongoDbService } from '@api/invoice/infrastructure/mongodb/adapters/invoice.mongodb.service';
import { OrderLogMongoDbService } from '@api/invoice/infrastructure/mongodb/adapters/order-log.mongodb.service';
import { INVOICE_SCHEMA, InvoiceSchema } from '@api/invoice/infrastructure/mongodb/schemas/invoice.schema';
import { ORDER_LOG_SCHEMA, OrderLogSchema } from '@api/invoice/infrastructure/mongodb/schemas/order-log.schema';
import { DynamicModule, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

@Module({})
export class MongoDbModule {
  static forRootAsync(): DynamicModule {
    const module = MongooseModule.forFeature([
      { name: INVOICE_SCHEMA, schema: InvoiceSchema },
      { name: ORDER_LOG_SCHEMA, schema: OrderLogSchema },
    ]);

    module.exports?.push(InvoiceMongoDbService, OrderLogMongoDbService);
    module.providers?.push(InvoiceMongoDbService, OrderLogMongoDbService);
    return module;
  }
}
