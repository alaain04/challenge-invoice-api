import { BaseEntity, JustProps, ValueObject } from '@libs/entity';

export class InvoiceData extends ValueObject {
  externalRef: string;
  orderId: string; // Changed from string to string[]
  path: string;
  sentAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;

  static build(data: JustProps<Partial<InvoiceData>>) {
    return new InvoiceData(data);
  }
}

export class Invoice extends BaseEntity<InvoiceData> {
  static build(id: string, data: JustProps<InvoiceData>) {
    return new Invoice(id, data);
  }
}
