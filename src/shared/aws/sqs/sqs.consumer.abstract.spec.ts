/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { faker } from "@faker-js/faker";
import { Test } from "@nestjs/testing";
import { EventEmitter } from "events";

import { Message } from '@aws-sdk/client-sqs';
import { SqsConsumer } from "./sqs.consumer.abstract";
import { SqsService } from "./sqs.service";

class TestConsumer extends SqsConsumer<Record<string, unknown>> {
  queueName(): string {
    return "test-queue";
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async handleMessage(_message: Record<string, unknown>): Promise<void> {
    return Promise.resolve();
  }
}

class FakeConsumerEmitter extends EventEmitter {
  start(): void { }

  stop(): EventEmitter {
    return this.removeAllListeners();
  }
}

describe("Sqs Consumer", () => {
  const consumerEmitter = new FakeConsumerEmitter();
  const subscribeMock = jest.fn().mockResolvedValue(consumerEmitter);

  const moduleBuilder = Test.createTestingModule({
    providers: [TestConsumer],
  }).useMocker((token) => {
    if (token === SqsService) {
      return {
        subscribe: subscribeMock,
      };
    }

    return null;
  });

  let consumer: TestConsumer;
  let handleMessageSpy: jest.SpyInstance;
  let startConsumerSpy: jest.SpyInstance;
  let captureExceptionSpy: jest.SpyInstance;

  beforeAll(async () => {
    const moduleRef = await moduleBuilder.compile();
    consumer = moduleRef.get(TestConsumer);

    startConsumerSpy = jest.spyOn(consumerEmitter, "start");
    handleMessageSpy = jest.spyOn(consumer, "handleMessage");
    captureExceptionSpy = jest.spyOn(consumer as any, "onError");
  });

  beforeEach(async () => {
    subscribeMock.mockClear();
    startConsumerSpy.mockClear();
    handleMessageSpy.mockClear();
    captureExceptionSpy.mockClear();

    await consumer.onModuleInit();
  });

  afterEach(async () => {
    // eslint-disable-next-line @typescript-eslint/await-thenable
    await consumer.onModuleDestroy();
  });

  it("subscribes to queue on init", () => {
    expect(subscribeMock).toHaveBeenCalledTimes(1);

    expect(String(subscribeMock.mock.calls[0][0]).startsWith("test-queue")).toBe(true);

    expect(startConsumerSpy).toHaveBeenCalledTimes(1);
  });

  it("handles Sqs messages", () => {
    expect(subscribeMock).toHaveBeenCalledTimes(1);

    const callback = subscribeMock.mock.calls[0][1] as (message: Message) => void;
    const messageId = faker.string.uuid();
    const body = { foo: "bar" };
    callback({
      Body: JSON.stringify(body),
      MessageId: messageId,
    } as Message);

    expect(handleMessageSpy).toHaveBeenCalledWith({ content: body, id: messageId });
  });

  it('handles "error" event', async () => {
    const error = new Error('Test error');
    const message = { foo: "bar" };

    await new Promise<void>((resolve) => {
      captureExceptionSpy.mockImplementationOnce(() => {
        resolve();
      });

      consumerEmitter.emit("error", error, message);
    });

    expect(captureExceptionSpy).toHaveBeenCalledTimes(1);
    expect(captureExceptionSpy).toHaveBeenCalledWith(error, message, "test-queue");
  });

  it('handles "processing_error" event', async () => {
    const error = new Error('Test processing error');
    const message = { foo: "bar" };

    await new Promise<void>((resolve) => {
      captureExceptionSpy.mockImplementationOnce(() => {
        resolve();
      });

      consumerEmitter.emit("processing_error", error, message);
    });

    expect(captureExceptionSpy).toHaveBeenCalledTimes(1);
    expect(captureExceptionSpy).toHaveBeenCalledWith(error, message, "test-queue");
  });
});