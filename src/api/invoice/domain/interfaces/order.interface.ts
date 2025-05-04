import { OrderLog, OrderLogData } from '@api/invoice/domain/entities/order-log.entity';

export const ORDER_LOG_SERVICE = Symbol('ORDER_LOG_SERVICE');

export interface OrderLogService {
  upsert(log: OrderLogData): Promise<OrderLog>;
  getOne(id: string, status?: string): Promise<OrderLog | undefined>;
}
