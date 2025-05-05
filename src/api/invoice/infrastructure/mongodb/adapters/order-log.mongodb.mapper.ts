import { OrderLog, OrderLogData } from '@api/invoice/domain/entities/order-log.entity';
import { OrderLogDocument } from '@api/invoice/infrastructure/mongodb/schemas/order-log.schema';
import { AnyKeys, QueryFilter } from 'mongoose';

export class OrderLogMongoDbMapper {
  static toDomain(order: OrderLogDocument): OrderLog {
    return OrderLog.build(order._id.toString(), {
      orderId: order.orderId,
      status: order.status,
    });
  }

  static fromDomain(order: OrderLogData): AnyKeys<OrderLogDocument> {
    return {
      orderId: order.orderId,
      status: order.status,
    };
  }

  static fromQueryFilterDomain(orderId?: string, status?: string): QueryFilter<OrderLogDocument> {
    return {
      ...(orderId ? { orderId } : {}),
      ...(status ? { status } : {}),
    };
  }
}
