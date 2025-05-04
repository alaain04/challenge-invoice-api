import { Invoice } from '@api/invoice/domain/entities/invoice.entity';
import { OrderLog } from '@api/invoice/domain/entities/order-log.entity';
import { INVOICE_SERVICE, InvoiceService } from '@api/invoice/domain/interfaces/invoice.interface';
import { ORDER_LOG_SERVICE, OrderLogService } from '@api/invoice/domain/interfaces/order.interface';
import { Inject, Logger } from '@nestjs/common';

type SendableInvoice = {
  orderLog?: OrderLog;
  invoice?: Invoice;
}

export class SendInvoiceUseCase {
  private readonly logger = new Logger(SendInvoiceUseCase.name);

  constructor(
    @Inject(ORDER_LOG_SERVICE) private readonly orderLogService: OrderLogService,
    @Inject(INVOICE_SERVICE) private readonly invoiceService: InvoiceService,
  ) { }

  async execute(sendableInvoice: SendableInvoice): Promise<void> {
    let { orderLog, invoice } = sendableInvoice;

    if (!orderLog) {
      orderLog = await this.orderLogService.getOne(invoice?.getData().orderId);

      if (!orderLog) {
        this.logger.debug(`OrderLog not found for invoice: ${invoice?.getData().externalRef}`);
        return;
      }
    }

    if (!invoice) {
      invoice = await this.invoiceService.getByOrderId(orderLog?.getData().orderId);

      if (!invoice) {
        this.logger.debug(`Invoice not found for orderId: ${orderLog?.getData().orderId}`);
        return;
      }
    }

    if (orderLog?.isShipped()) {
      const { externalRef, orderId } = invoice.getData();

      await this.invoiceService.send(externalRef, orderId);

      this.logger.debug(`Invoice ${externalRef} successfully sent for orderId: ${orderId}`);
    }
  }
}
