import { Invoice } from '@api/invoice/domain/entities/invoice.entity';
import { InvoiceDto } from '@api/invoice/infrastructure/http/dto/response/invoice.dto';
import { SingleResponse } from '@libs/api-utils';

export class InvoiceResponse extends SingleResponse<InvoiceDto> {
  constructor(invoice: Invoice) {
    super(InvoiceDto.fromDomain(invoice));
  }
}
