import { Invoice } from '@api/invoice/domain/entities/invoice.entity';
import { InvoiceDto } from '@api/invoice/infrastructure/http/dto/response/invoice.dto';
import { PaginatedResponse } from '@libs/api-utils';

export class InvoicesResponse extends PaginatedResponse<InvoiceDto> {
  constructor(invoices: Invoice[], page: number, total: number,) {
    const invoiceDtos = invoices.map((invoice) => InvoiceDto.fromDomain(invoice));

    super(invoiceDtos, page, total);
  }
}
