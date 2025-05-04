import { SendInvoiceUseCase } from '@api/invoice/application/send-invoice.use-case';
import { FILE_SERVICE, FileData, FileService } from '@api/invoice/domain/interfaces/file.service';
import { INVOICE_SERVICE, InvoiceService } from '@api/invoice/domain/interfaces/invoice.interface';
import { ORDER_LOG_SERVICE, OrderLogService } from '@api/invoice/domain/interfaces/order.interface';
import { ValidationError } from '@libs/errors';
import { Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Invoice, InvoiceData, } from '../domain/entities/invoice.entity';

export class CreateInvoiceUseCase {
  constructor(
    @Inject(INVOICE_SERVICE) private readonly invoiceService: InvoiceService,
    @Inject(ORDER_LOG_SERVICE) private readonly orderLogService: OrderLogService,
    @Inject(FILE_SERVICE) private readonly fileService: FileService,
    private readonly configService: ConfigService,
    private readonly sendInvoiceUseCase: SendInvoiceUseCase
  ) { }

  async execute(invoice: InvoiceData, file: Buffer, extension: string): Promise<Invoice> {
    const exists = await this.invoiceService.getOne(invoice.externalRef, invoice.orderId);

    if (exists)
      throw new ValidationError({
        externalRef: { exists: true },
      });

    const orderLog = await this.orderLogService.getOne(invoice.orderId);

    if (!orderLog)
      throw new ValidationError({
        orderId: { exists: false },
      });

    const fileData: FileData = {
      bucket: this.configService.get('bucket.name'),
      name: invoice.externalRef,
      extension: extension,
      file,
    };

    await this.fileService.save(fileData);

    const created = await this.invoiceService.create(invoice);

    await this.sendInvoiceUseCase.execute({ invoice: created });

    return created;
  }
}
