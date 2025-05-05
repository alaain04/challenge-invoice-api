import { Test, TestingModule } from '@nestjs/testing';
import { OrderLog } from '../domain/entities/order-log.entity';
import { ORDER_LOG_SERVICE } from '../domain/interfaces/order.interface';
import { SendInvoiceUseCase } from './send-invoice.use-case';
import { UpsertOrderLogUseCase } from './upsert-order-log.use-case';

describe('UpsertOrderLogUseCase', () => {
  let useCase: UpsertOrderLogUseCase;
  let orderLogService: jest.Mocked<any>;
  let sendInvoiceUseCase: jest.Mocked<SendInvoiceUseCase>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UpsertOrderLogUseCase,
        {
          provide: ORDER_LOG_SERVICE,
          useValue: {
            upsert: jest.fn(),
          },
        },
        {
          provide: SendInvoiceUseCase,
          useValue: {
            execute: jest.fn(),
          },
        },
      ],
    }).compile();

    useCase = module.get<UpsertOrderLogUseCase>(UpsertOrderLogUseCase);
    orderLogService = module.get(ORDER_LOG_SERVICE);
    sendInvoiceUseCase = module.get(SendInvoiceUseCase);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('execute', () => {
    const mockOrderLogData = {
      orderId: 'ORDER-123',
      status: 'SHIPPED',
    };

    it('should upsert order log and trigger invoice sending', async () => {
      const mockOrderLog = new OrderLog('1', mockOrderLogData);
      orderLogService.upsert.mockResolvedValue(mockOrderLog);

      const result = await useCase.execute(mockOrderLogData);

      expect(orderLogService.upsert).toHaveBeenCalledWith(mockOrderLogData);
      expect(sendInvoiceUseCase.execute).toHaveBeenCalledWith({
        orderLog: mockOrderLog,
      });
      expect(result).toBe(mockOrderLog);
    });

    it('should propagate errors from orderLogService', async () => {
      const error = new Error('Database error');
      orderLogService.upsert.mockRejectedValue(error);

      await expect(useCase.execute(mockOrderLogData))
        .rejects
        .toThrow(error);

      expect(sendInvoiceUseCase.execute).not.toHaveBeenCalled();
    });

    it('should propagate errors from sendInvoiceUseCase', async () => {
      const mockOrderLog = new OrderLog('1', mockOrderLogData);
      const error = new Error('Send invoice error');

      orderLogService.upsert.mockResolvedValue(mockOrderLog);
      sendInvoiceUseCase.execute.mockRejectedValue(error);

      await expect(useCase.execute(mockOrderLogData))
        .rejects
        .toThrow(error);
    });
  });
});