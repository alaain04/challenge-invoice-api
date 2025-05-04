import { INVOICE_SERVICE, InvoiceFilter, InvoiceService } from '@api/invoice/domain/interfaces/invoice.interface';
import { Page } from '@libs/api-utils/domain/page.entity';
import { Inject } from '@nestjs/common';
import { Invoice, } from '../domain/entities/invoice.entity';

export class GetInvoicesUseCase {
  constructor(
    @Inject(INVOICE_SERVICE) private readonly invoiceService: InvoiceService,
  ) { }

  async execute(filter: InvoiceFilter): Promise<Page<Invoice>> {
    const page = await this.invoiceService.get(filter);

    return page;
  }
}
