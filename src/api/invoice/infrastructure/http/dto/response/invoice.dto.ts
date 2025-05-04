import { Invoice } from '@api/invoice/domain/entities/invoice.entity';
import { JustProps } from '@libs/entity';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class InvoiceDto {
  @IsString()
  @IsNotEmpty()
  id: string;

  @IsString()
  @IsNotEmpty()
  externalRef: string;

  @IsString()
  @IsNotEmpty()
  orderId: string;

  @IsString()
  @IsOptional()
  sentAt?: string;

  @IsString()
  @IsNotEmpty()
  createdAt: string;

  @IsString()
  @IsNotEmpty()
  updatedAt: string;

  constructor(data: JustProps<Partial<InvoiceDto>>) {
    Object.assign(this, data);
  }

  static fromDomain(order: Invoice): InvoiceDto {
    const { externalRef, createdAt, orderId, updatedAt, sentAt } = order.getData();
    return {
      id: order.id,
      externalRef,
      orderId,
      createdAt: createdAt.toISOString(),
      updatedAt: updatedAt.toISOString(),
      sentAt: sentAt?.toISOString(),
    }
  }
}