import { SendInvoiceUseCase } from '@api/invoice/application/send-invoice.use-case';
import { OrderLog, OrderLogData } from '@api/invoice/domain/entities/order-log.entity';
import { ORDER_LOG_SERVICE, OrderLogService } from '@api/invoice/domain/interfaces/order.interface';
import { Inject } from '@nestjs/common';

export class UpsertOrderLogUseCase {
  constructor(
    @Inject(ORDER_LOG_SERVICE) private readonly orderLogService: OrderLogService,
    private readonly sendInvoiceUseCase: SendInvoiceUseCase
  ) { }

  async execute(orderLogData: OrderLogData): Promise<OrderLog> {
    const orderLog = await this.orderLogService.upsert(orderLogData);

    await this.sendInvoiceUseCase.execute({ orderLog });

    return orderLog;
  }
}
