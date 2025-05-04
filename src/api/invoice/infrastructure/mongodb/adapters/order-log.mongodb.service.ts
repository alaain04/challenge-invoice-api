import { OrderLog, OrderLogData } from '@api/invoice/domain/entities/order-log.entity';
import { OrderLogService } from '@api/invoice/domain/interfaces/order.interface';
import { OrderLogMongoDbMapper } from '@api/invoice/infrastructure/mongodb/adapters/order-log.mongodb.mapper';
import { ORDER_LOG_SCHEMA, OrderLogDocument, OrderLogModel } from '@api/invoice/infrastructure/mongodb/schemas/order-log.schema';
import { InjectModel } from '@nestjs/mongoose';

export class OrderLogMongoDbService implements OrderLogService {
  constructor(
    @InjectModel(ORDER_LOG_SCHEMA)
    private readonly orderLogModel: OrderLogModel,
  ) { }

  async upsert(order: OrderLogData): Promise<OrderLog> {
    const data = OrderLogMongoDbMapper.fromDomain(order);
    const upserted = await this.orderLogModel
      .findOneAndUpdate({ orderId: data.orderId }, { status: data.status }, { upsert: true, new: true })
      .lean<OrderLogDocument>();

    return OrderLogMongoDbMapper.toDomain(upserted);
  }

  async getOne(orderId?: string, status?: string): Promise<OrderLog | undefined> {
    const filter = OrderLogMongoDbMapper.fromQueryFilterDomain(orderId, status);
    const log = await this.orderLogModel.findOne(filter).lean<OrderLogDocument>();

    if (!log) return;

    return OrderLogMongoDbMapper.toDomain(log);
  }
}
