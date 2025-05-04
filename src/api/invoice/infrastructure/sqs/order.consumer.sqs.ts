import { UpsertOrderLogUseCase } from '@api/invoice/application/upsert-order-log.use-case';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Message, SqsConsumer } from '@shared/aws/sqs';

type OrderMessage = {
  orderId: string;
  status: string;
}

@Injectable()
export class OrderConsumer extends SqsConsumer<OrderMessage> {
  private readonly queueUrl: string;
  constructor(
    private readonly upsertOrderLogUseCase: UpsertOrderLogUseCase,
    private readonly configService: ConfigService
  ) {
    super();
    this.queueUrl = this.configService.get<string>('queue.name');
  }

  queueName(): string {
    return this.queueUrl;
  }

  async handleMessage(message: Message<OrderMessage>): Promise<void> {
    const content = message.content;

    await this.upsertOrderLogUseCase.execute(content);
    console.log('Order log upserted', content);
  }

}