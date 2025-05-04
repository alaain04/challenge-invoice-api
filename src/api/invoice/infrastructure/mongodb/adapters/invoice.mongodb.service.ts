import { Invoice, InvoiceData } from '@api/invoice/domain/entities/invoice.entity';
import { InvoiceFilter, InvoiceService } from '@api/invoice/domain/interfaces/invoice.interface';
import { InvoiceMongoDbMapper } from '@api/invoice/infrastructure/mongodb/adapters/invoice.mongodb.mapper';
import { INVOICE_SCHEMA, InvoiceDocument, InvoiceModel } from '@api/invoice/infrastructure/mongodb/schemas/invoice.schema';
import { Page } from '@libs/api-utils/domain/page.entity';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

@Injectable()
export class InvoiceMongoDbService implements InvoiceService {
  constructor(
    @InjectModel(INVOICE_SCHEMA)
    private readonly invoiceModel: InvoiceModel,
  ) { }

  async create(invoice: InvoiceData): Promise<Invoice> {
    const data = InvoiceMongoDbMapper.fromDomain(invoice);
    const created = await this.invoiceModel.create(data);

    return InvoiceMongoDbMapper.toDomain(created);
  }

  async getByOrderId(orderId: string): Promise<Invoice | undefined> {
    const invoice = await this.invoiceModel.findOne({ orderId }).lean<InvoiceDocument>();

    if (!invoice) return;

    return InvoiceMongoDbMapper.toDomain(invoice);
  }

  async getOne(externalRef: string, orderId: string): Promise<Invoice | undefined> {
    const invoice = await this.invoiceModel.findOne({ externalRef, orderId }).lean<InvoiceDocument>();

    if (!invoice) return;

    return InvoiceMongoDbMapper.toDomain(invoice);
  }

  async get(filter: InvoiceFilter): Promise<Page<Invoice>> {
    const count = await this.invoiceModel.countDocuments(InvoiceMongoDbMapper.fromQueryFilterDomain(filter));

    const items = await this.invoiceModel.aggregate()
      .match(InvoiceMongoDbMapper.fromQueryFilterDomain(filter))
      .skip((filter.page - 1) * filter.pageSize)
      .limit(filter.pageSize)
      .sort({ createdAt: -1 })
    const Invoices = items.map((item) => InvoiceMongoDbMapper.toDomain(item));

    return new Page<Invoice>(filter.page, filter.pageSize, count, Invoices);
  }

  async send(externalRef: string, orderId: string): Promise<Invoice> {
    const invoice = await this.invoiceModel.findOneAndUpdate({ externalRef, orderId }, { sentAt: new Date() }, { new: true });
    if (!invoice) return;

    return InvoiceMongoDbMapper.toDomain(invoice);
  }
}
