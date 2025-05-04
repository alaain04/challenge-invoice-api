import { BaseEntity, JustProps, ValueObject } from '@libs/entity';

export class OrderLogData extends ValueObject {
  orderId: string;
  status: string;

  static build(data: JustProps<Partial<OrderLogData>>) {
    return new OrderLogData(data);
  }
}

export class OrderLog extends BaseEntity<OrderLogData> {
  static build(id: string, data: JustProps<OrderLogData>) {
    return new OrderLog(id, data);
  }

  isShipped(): boolean {
    return this.getData().status === 'SHIPPED';
  }
}
