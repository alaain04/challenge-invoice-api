import {
  GetQueueUrlCommand,
  Message,
  QueueDoesNotExist,
  SQSClient,
} from "@aws-sdk/client-sqs";
import { Injectable } from "@nestjs/common";
import { Consumer } from "sqs-consumer";

@Injectable()
export class SqsService {
  constructor(private readonly client: SQSClient) { }

  async subscribe(queueName: string, handler: (message: Message) => Promise<void>): Promise<Consumer> {
    const queueUrl = await this.getQueueUrl(queueName);

    const consumer = Consumer.create({
      queueUrl,
      attributeNames: ["All"],
      visibilityTimeout: 30,
      heartbeatInterval: 25,
      sqs: this.client,
      async handleMessage(message: Message) {
        await handler(message);
        return message;
      },
    });

    return consumer;
  }

  private async getQueueUrl(queueName: string): Promise<string> {
    try {
      const queueUrl = await this.client.send(
        new GetQueueUrlCommand({
          QueueName: queueName,
        }),
      );

      if (!queueUrl.QueueUrl) {
        throw new Error(`Queue ${queueName} not found`);
      }

      return queueUrl.QueueUrl;
    } catch (error) {
      if (error instanceof QueueDoesNotExist) {
        throw new Error(`Queue ${queueName} not found`);
      }

      throw error as Error;
    }
  }
}