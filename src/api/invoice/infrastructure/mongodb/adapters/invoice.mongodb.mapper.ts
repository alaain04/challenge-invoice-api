import { Invoice, InvoiceData } from '@api/invoice/domain/entities/invoice.entity';
import { InvoiceFilter } from '@api/invoice/domain/interfaces/invoice.interface';
import { InvoiceDocument } from '@api/invoice/infrastructure/mongodb/schemas/invoice.schema';
import { AnyKeys, FilterQuery } from 'mongoose';

export class InvoiceMongoDbMapper {
  static toDomain(invoice: InvoiceDocument): Invoice {
    return Invoice.build(invoice._id.toString(), {
      externalRef: invoice.externalRef,
      orderId: invoice.orderId,
      path: invoice.path,
      sentAt: invoice.sentAt,
      createdAt: invoice.createdAt,
      updatedAt: invoice.updatedAt,
    });
  }

  static fromDomain(invoice: InvoiceData): AnyKeys<InvoiceDocument> {
    return {
      externalRef: invoice.externalRef,
      orderId: invoice.orderId,
      path: invoice.path,
      createdAt: invoice.createdAt,
    };
  }

  static fromQueryFilterDomain(filter: Partial<InvoiceFilter>): FilterQuery<InvoiceDocument> {
    return {
      ...(filter.externalRef ? { externalRef: filter.externalRef } : {}),
      ...(filter.orderId ? { orderId: filter.orderId } : {}),
    };
  }
}
