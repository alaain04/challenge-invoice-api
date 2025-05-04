import { GetQueueUrlCommand, QueueDoesNotExist, SQSClient } from '@aws-sdk/client-sqs';
import { Consumer } from 'sqs-consumer';
import { SqsService } from './sqs.service';

jest.mock('sqs-consumer', () => ({
  Consumer: {
    create: jest.fn(),
  },
}));

describe('SqsService', () => {
  let sqsService: SqsService;
  let sqsClientMock: jest.Mocked<SQSClient>;

  beforeEach(() => {
    sqsClientMock = {
      send: jest.fn() as jest.MockedFunction<SQSClient['send']>,
    } as unknown as jest.Mocked<SQSClient>;

    sqsService = new SqsService(sqsClientMock);
  });

  describe('getQueueUrl', () => {
    it('should return the queue URL if the queue exists', async () => {
      const queueName = 'test-queue';
      const queueUrl = 'https://sqs.aws-region.amazonaws.com/123456789012/test-queue';

      (sqsClientMock.send as jest.Mock).mockResolvedValueOnce({ QueueUrl: queueUrl });

      const result = await sqsService['getQueueUrl'](queueName);

      expect(result).toBe(queueUrl);
      expect(sqsClientMock.send).toHaveBeenCalledWith(expect.any(GetQueueUrlCommand));
    });

    it('should throw an error if the queue does not exist', async () => {
      const queueName = 'non-existent-queue';

      // Properly construct the QueueDoesNotExist error
      const queueDoesNotExistError = new QueueDoesNotExist({
        message: `Fake message.`,
        $metadata: {},
      });

      (sqsClientMock.send as jest.Mock).mockRejectedValueOnce(queueDoesNotExistError);

      await expect(sqsService['getQueueUrl'](queueName)).rejects.toThrow(
        `Queue ${queueName} not found`,
      );
    });

    it('should rethrow other errors', async () => {
      const queueName = 'test-queue';
      const error = new Error('Unexpected error');

      (sqsClientMock.send as jest.Mock).mockRejectedValueOnce(error);

      await expect(sqsService['getQueueUrl'](queueName)).rejects.toThrow(error);
    });
  });

  describe('subscribe', () => {
    it('should create a consumer and return it', async () => {
      const queueName = 'test-queue';
      const queueUrl = 'https://sqs.aws-region.amazonaws.com/123456789012/test-queue';
      const handler = jest.fn();
      const consumerMock = { start: jest.fn() };

      (sqsClientMock.send as jest.Mock).mockResolvedValueOnce({ QueueUrl: queueUrl });
      (Consumer.create as jest.Mock).mockReturnValueOnce(consumerMock);

      const consumer = await sqsService.subscribe(queueName, handler);

      expect(consumer).toBe(consumerMock);
      expect(sqsClientMock.send).toHaveBeenCalledWith(expect.any(GetQueueUrlCommand));
    });
  });
});